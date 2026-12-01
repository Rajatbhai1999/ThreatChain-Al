const {
    testZAPConnection,
    startSpider,
    getSpiderStatus,
    getAlerts
} = require("../services/zapServices");

const {
    analyzeVulnerability
} = require("../services/aiServices");

const Asset = require("../models/Asset");
const Scan = require("../models/Scan");

const getScanStatus = async (req, res) => {
    try {
        const { id } = req.params;

        const scan = await Scan.findOne({
            _id: id,
            startedBy: req.user.id
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found or access denied"
            });
        }

        const spiderResult = await getSpiderStatus(scan.zapScanId);

        if (!spiderResult.success) {
            return res.status(500).json({
                success: false,
                message: "Unable to get ZAP Spider status",
                error: spiderResult.error
            });
        }

        const progress = spiderResult.status;

        if (progress >= 100) {
            scan.status = "completed";
            await scan.save();
        }

        res.status(200).json({
            success: true,
            scanId: scan._id,
            status: scan.status,
            progress: progress,
            targetUrl: scan.targetUrl
        });

    } catch (error) {
        console.error("Get scan status error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to get scan status"
        });
    }
};

const getScanAlerts = async (req, res) => {
    try {
        const { id } = req.params;

        const scan = await Scan.findOne({
            _id: id,
            startedBy: req.user.id
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found or access denied"
            });
        }

        if (scan.status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "Scan is not completed yet"
            });
        }

        const alertResult = await getAlerts(scan.targetUrl);

        if (!alertResult.success) {
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve ZAP alerts",
                error: alertResult.error
            });
        }

        const existingVulnerabilities = scan.vulnerabilities || [];

        const vulnerabilities = alertResult.alerts.map((alert) => {
            const title = alert.alert || "Unknown Vulnerability";
            const url = alert.url || "";
            const method = alert.method || "";
            const parameter = alert.param || "";

            const existingVulnerability = existingVulnerabilities.find(
                (vulnerability) =>
                    vulnerability.title === title &&
                    vulnerability.url === url &&
                    vulnerability.method === method &&
                    vulnerability.parameter === parameter
                );

            const vulnerability = {
                title,
                risk: alert.risk || "Informational",
                confidence: alert.confidence || "Unknown",
                url,
                method,
                parameter,
                description: alert.description || "",
                solution: alert.solution || "",
                reference: alert.reference || "",
                cweId: alert.cweid || "",
                wascId: alert.wascid || ""
            };

            // Preserve previous AI analysis
            if (existingVulnerability?.aiAnalysis) {
                vulnerability.aiAnalysis = existingVulnerability.aiAnalysis;
            }

            return vulnerability;
        });

        scan.vulnerabilities = vulnerabilities;

        await scan.save();

        // Calculate severity summary
        const summary = {
            high: 0,
            medium: 0,
            low: 0,
            informational: 0
        };

        alertResult.alerts.forEach((alert) => {
            const risk = String(alert.risk || "").toLowerCase();

            if (risk === "high") {
                summary.high++;
            } else if (risk === "medium") {
                summary.medium++;
            } else if (risk === "low") {
                summary.low++;
            } else {
                summary.informational++;
            }
        });

        scan.summary = summary;

        await scan.save();

        res.status(200).json({
            success: true,
            scanId: scan._id,
            targetUrl: scan.targetUrl,
            totalAlerts: vulnerabilities.length,
            summary,
            vulnerabilities: vulnerabilities
        });

    } catch (error) {
        console.error("Get scan alerts error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve scan alerts"
        });
    }
};

const analyzeScan = async (req, res) => {
    try {
        const { id } = req.params;

        const requestedLimit = parseInt(req.query.limit);

        const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
            ? Math.min(requestedLimit, 100)
            : 1;

        const scan = await Scan.findOne({
            _id: id,
            startedBy: req.user.id
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found or access denied"
            });
        }

        if (!scan.vulnerabilities || scan.vulnerabilities.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No vulnerabilities available for AI analysis"
            });
        }

        let analyzedCount = 0;

        // Analyze vulnerabilities one by one
        for (let i = 0; i < scan.vulnerabilities.length; i++) {

            if (analyzedCount >= limit) {
                break;
            }

            const vulnerability = scan.vulnerabilities[i];

            // Skip vulnerabilities that already have AI analysis
            if (vulnerability.aiAnalysis) {
                continue;
            }

            console.log(
                `🤖 AI analyzing vulnerability ${i + 1}/${scan.vulnerabilities.length}: ${vulnerability.title}`
            );

            const result = await analyzeVulnerability(vulnerability);

            if (!result.success) {
                console.error(
                    `❌ AI analysis failed for vulnerability ${i + 1}:`,
                    result.error
                );

                // Save everything analyzed so far
                await scan.save();

                return res.status(500).json({
                    success: false,
                    message: "AI analysis stopped because one vulnerability failed",
                    error: result.error,
                    analyzedBeforeFailure: analyzedCount,
                    totalVulnerabilities: scan.vulnerabilities.length
                });
            }

            // Attach AI analysis to the existing vulnerability
            scan.vulnerabilities[i].aiAnalysis = result.analysis;

            analyzedCount++;

            // Save after every vulnerability
            await scan.save();

            console.log(
                `✅ AI analysis completed: ${i + 1}/${scan.vulnerabilities.length}`
            );
        }

        res.status(200).json({
            success: true,
            message: "AI batch vulnerability analysis completed",
            scanId: scan._id,
            requestedLimit: limit,
            totalAnalyzed: analyzedCount,
            totalVulnerabilities: scan.vulnerabilities.length
        });

    } catch (error) {

        console.error("AI batch analysis error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to complete AI batch analysis",
            error: error.message
        });
    }
};

const testZAP = async (req, res) => {
    try {
        const result = await testZAPConnection();

        if (!result.connected) {
            return res.status(503).json({
                success: false,
                message: "ZAP connection failed",
                error: result.error
            });
        }

        res.status(200).json({
            success: true,
            message: "ZAP connected successfully",
            zapVersion: result.version
        });

    } catch (error) {
        console.error("ZAP test error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to connect to ZAP"
        });
    }
};

const startScan = async (req, res) => {
    try {
        const { assetId } = req.body;

        if (!assetId) {
            return res.status(400).json({
                success: false,
                message: "Asset ID is required"
            });
        }

        // Only allow the logged-in user to scan their own asset
        const asset = await Asset.findOne({
            _id: assetId,
            createdBy: req.user.id
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Asset not found or access denied"
            });
        }

        // Create scan record
        const scan = await Scan.create({
            asset: asset._id,
            startedBy: req.user.id,
            targetUrl: asset.url,
            status: "running"
        });

        // Start ZAP Spider
        const spiderResult = await startSpider(asset.url);

        if (!spiderResult.success) {
            scan.status = "failed";
            scan.error = spiderResult.error;

            await scan.save();

            return res.status(500).json({
                success: false,
                message: "Unable to start ZAP Spider",
                scanId: scan._id
            });
        }

        scan.zapScanId = spiderResult.scanId;

        await scan.save();

        res.status(201).json({
            success: true,
            message: "Spider scan started successfully",
            scanId: scan._id,
            zapScanId: spiderResult.scanId,
            targetUrl: asset.url
        });

    } catch (error) {
        console.error("Start scan error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to start scan"
        });
    }
};

// Get complete scan report
const getScanReport = async (req, res) => {
    try {
        const { id } = req.params;

        const scan = await Scan.findOne({
            _id: id,
            startedBy: req.user.id
        });

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found or access denied"
            });
        }

        const vulnerabilities = scan.vulnerabilities || [];

        // Count AI analyzed vulnerabilities
        const aiAnalyzed = vulnerabilities.filter(
            (vulnerability) =>
                vulnerability.aiAnalysis &&
                vulnerability.aiAnalysis.priority
        ).length;

        const aiRemaining = vulnerabilities.length - aiAnalyzed;

        // Risk summary
        const summary = {
            high: 0,
            medium: 0,
            low: 0,
            informational: 0
        };

        vulnerabilities.forEach((vulnerability) => {
            const risk = (vulnerability.risk || "").toLowerCase();

            if (risk === "high") {
                summary.high++;
            } else if (risk === "medium") {
                summary.medium++;
            } else if (risk === "low") {
                summary.low++;
            } else {
                summary.informational++;
            }
        });

        res.status(200).json({
            success: true,
            scanId: scan._id,
            targetUrl: scan.targetUrl,
            status: scan.status,
            totalVulnerabilities: vulnerabilities.length,
            aiAnalyzed,
            aiRemaining,
            summary,
            vulnerabilities
        });

    } catch (error) {

        console.error("Get scan report error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate scan report",
            error: error.message
        });
    }
};

const getScans = async (req, res) => {
    try {
        const scans = await Scan.find({
            startedBy: req.user.id
        })
            .sort({ createdAt: -1 })
            .populate("asset", "organizationName websiteName url");

        res.status(200).json({
            success: true,
            totalScans: scans.length,
            scans
        });

    } catch (error) {
        console.error("Get scans error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch scans",
            error: error.message
        });
    }
};

module.exports = {
    testZAP,
    startScan,
    getScanStatus,
    getScanAlerts,
    analyzeScan,
    getScanReport,
    getScans
};
