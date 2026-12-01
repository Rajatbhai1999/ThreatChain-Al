const Scan = require("../models/Scan");

const {
    recordAssessment,
    getRecord,
    CONTRACT_ADDRESS
} = require("../services/blockchainService");

const {
    generateReportHash
} = require("../utils/hashUtils");


const recordScanOnBlockchain = async (req, res) => {

    try {

        const { scanId } = req.params;

        const scan = await Scan.findById(scanId);

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found"
            });
        }

        if (scan.startedBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized access"
            });
        }

        if (scan.status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "Only completed scans can be recorded on blockchain"
            });
        }

        if (scan.blockchainTxHash) {
            return res.status(400).json({
                success: false,
                message: "Scan is already recorded on blockchain",
                transactionHash: scan.blockchainTxHash
            });
        }

        const reportHash = generateReportHash(scan);

        console.log("Generated report hash:", reportHash);

        const blockchainResult = await recordAssessment(
            scan._id.toString(),
            scan.targetUrl,
            reportHash
        );

        const recordCount = await require("../services/blockchainService")
            .getRecordCount();

        const recordId = recordCount - 1;

        scan.reportHash = reportHash;
        scan.blockchainRecordId = recordId.toString();
        scan.blockchainTxHash = blockchainResult.transactionHash;
        scan.blockchainRecordedAt = new Date();
        scan.blockchainContractAddress = CONTRACT_ADDRESS;

        await scan.save();

        res.json({
            success: true,
            message: "Security assessment recorded on blockchain",
            scanId: scan._id,
            reportHash,
            blockchainRecordId: recordId,
            transactionHash: blockchainResult.transactionHash,
            contractAddress: CONTRACT_ADDRESS
        });

    } catch (error) {

        console.error("Blockchain recording error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to record assessment on blockchain",
            error: error.message
        });
    }
};


const getBlockchainRecord = async (req, res) => {

    try {

        const { scanId } = req.params;

        const scan = await Scan.findById(scanId);

        if (!scan) {
            return res.status(404).json({
                success: false,
                message: "Scan not found"
            });
        }

        if (scan.startedBy.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized access"
            });
        }

        if (!scan.blockchainRecordId) {
            return res.status(404).json({
                success: false,
                message: "No blockchain record exists for this scan"
            });
        }

        const record = await getRecord(
            Number(scan.blockchainRecordId)
        );

        res.json({
            success: true,
            record
        });

    } catch (error) {

        console.error("Blockchain record error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve blockchain record",
            error: error.message
        });
    }
};


module.exports = {
    recordScanOnBlockchain,
    getBlockchainRecord
};