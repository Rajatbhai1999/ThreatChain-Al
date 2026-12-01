import React, { useEffect, useState } from "react";
import { getScans, getScanReport } from "./dashboardApi";

function Vulnerabilities() {
    const [scans, setScans] = useState([]);
    const [report, setReport] = useState(null);
    const [selectedVulnerability, setSelectedVulnerability] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadVulnerabilities();
    }, []);

    const loadVulnerabilities = async () => {
        try {
            setLoading(true);

            const response = await getScans();
            const scanList = response.data.scans || [];

            setScans(scanList);

            const latestScan = scanList.find(
                (scan) => scan.status === "completed"
            );

            if (latestScan?._id) {
                const reportResponse = await getScanReport(latestScan._id);
                setReport(reportResponse.data);
            }
        } catch (error) {
            console.error("Vulnerability loading error:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <h2>Vulnerabilities</h2>
                <p>Loading vulnerability data...</p>
            </div>
        );
    }

    const vulnerabilities = report?.vulnerabilities || [];

    return (
        <div className="page-container">

            <div className="page-header">
                <div>
                    <h1>Vulnerabilities</h1>
                    <p>
                        Security findings detected by OWASP ZAP and analyzed
                        using local AI.
                    </p>
                </div>
            </div>

            <div className="vulnerability-info">

                <div className="info-card">
                    <span>Latest Target</span>
                    <strong>
                        {report?.targetUrl || "No target"}
                    </strong>
                </div>

                <div className="info-card">
                    <span>Total Findings</span>
                    <strong>
                        {report?.totalVulnerabilities || 0}
                    </strong>
                </div>

                <div className="info-card">
                    <span>AI Analyzed</span>
                    <strong>
                        {report?.aiAnalyzed || 0}
                    </strong>
                </div>

                <div className="info-card">
                    <span>AI Remaining</span>
                    <strong>
                        {report?.aiRemaining || 0}
                    </strong>
                </div>

            </div>

            <div className="vulnerability-list">

                {vulnerabilities.length === 0 ? (
                    <div className="empty-state">
                        <h3>No vulnerabilities found</h3>
                        <p>
                            Run a security scan to detect vulnerabilities.
                        </p>
                    </div>
                ) : (

                    vulnerabilities.map((vulnerability, index) => {

                        const ai = vulnerability.aiAnalysis;

                        return (
                            <div
                                className="vulnerability-card"
                                key={index}
                            >

                                <div className="vulnerability-main">

                                    <div>
                                        <h3>
                                            {vulnerability.title ||
                                                "Unnamed Vulnerability"}
                                        </h3>

                                        <p className="vulnerability-url">
                                            {vulnerability.method || "GET"}{" "}
                                            {vulnerability.url || "Unknown URL"}
                                        </p>
                                    </div>

                                    <div className="vulnerability-badges">

                                        <span
                                            className={`risk-badge ${(
                                                vulnerability.risk || ""
                                            ).toLowerCase()}`}
                                        >
                                            {vulnerability.risk ||
                                                "Unknown"}
                                        </span>

                                        {ai && (
                                            <span className="ai-priority">
                                                AI: {ai.priority}
                                            </span>
                                        )}

                                    </div>

                                </div>

                                <div className="vulnerability-description">
                                    <p>
                                        {vulnerability.description ||
                                            "No description available."}
                                    </p>
                                </div>

                                <div className="vulnerability-footer">

                                    <div className="finding-meta">
                                        <span>
                                            Confidence:{" "}
                                            {vulnerability.confidence ||
                                                "Unknown"}
                                        </span>

                                        {vulnerability.cweId && (
                                            <span>
                                                CWE: {vulnerability.cweId}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        className="details-button"
                                        onClick={() =>
                                            setSelectedVulnerability(
                                                vulnerability
                                            )
                                        }
                                    >
                                        View Details
                                    </button>

                                </div>

                            </div>
                        );
                    })

                )}

            </div>

            {selectedVulnerability && (

                <div
                    className="modal-overlay"
                    onClick={() =>
                        setSelectedVulnerability(null)
                    }
                >

                    <div
                        className="vulnerability-modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <button
                            className="modal-close"
                            onClick={() =>
                                setSelectedVulnerability(null)
                            }
                        >
                            ×
                        </button>

                        <h2>
                            {selectedVulnerability.title}
                        </h2>

                        <p className="modal-url">
                            {selectedVulnerability.method}{" "}
                            {selectedVulnerability.url}
                        </p>

                        <div className="detail-section">

                            <h4>Security Finding</h4>

                            <p>
                                {selectedVulnerability.description ||
                                    "No description available."}
                            </p>

                        </div>

                        <div className="detail-section">

                            <h4>Risk & Confidence</h4>

                            <p>
                                Risk:{" "}
                                <strong>
                                    {selectedVulnerability.risk}
                                </strong>
                            </p>

                            <p>
                                Confidence:{" "}
                                <strong>
                                    {selectedVulnerability.confidence}
                                </strong>
                            </p>

                        </div>

                        {selectedVulnerability.solution && (

                            <div className="detail-section">

                                <h4>Recommended Solution</h4>

                                <p>
                                    {selectedVulnerability.solution}
                                </p>

                            </div>

                        )}

                        {selectedVulnerability.aiAnalysis && (

                            <div className="ai-analysis-box">

                                <div className="ai-title">
                                    ✦ AI Security Analysis
                                </div>

                                <div className="ai-detail">

                                    <h4>AI Priority</h4>

                                    <p>
                                        {
                                            selectedVulnerability
                                                .aiAnalysis
                                                .priority
                                        }
                                    </p>

                                </div>

                                <div className="ai-detail">

                                    <h4>Severity Reason</h4>

                                    <p>
                                        {
                                            selectedVulnerability
                                                .aiAnalysis
                                                .severityReason
                                        }
                                    </p>

                                </div>

                                <div className="ai-detail">

                                    <h4>Technical Explanation</h4>

                                    <p>
                                        {
                                            selectedVulnerability
                                                .aiAnalysis
                                                .technicalExplanation
                                        }
                                    </p>

                                </div>

                                <div className="ai-detail">

                                    <h4>Business Impact</h4>

                                    <p>
                                        {
                                            selectedVulnerability
                                                .aiAnalysis
                                                .businessImpact
                                        }
                                    </p>

                                </div>

                                <div className="ai-detail">

                                    <h4>Recommended Fix</h4>

                                    <p>
                                        {
                                            selectedVulnerability
                                                .aiAnalysis
                                                .recommendedFix
                                        }
                                    </p>

                                </div>

                                <div className="ai-grid">

                                    <div>
                                        <span>
                                            False Positive
                                        </span>

                                        <strong>
                                            {
                                                selectedVulnerability
                                                    .aiAnalysis
                                                    .falsePositiveLikelihood
                                            }
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            AI Confidence
                                        </span>

                                        <strong>
                                            {
                                                selectedVulnerability
                                                    .aiAnalysis
                                                    .confidence
                                            }
                                        </strong>
                                    </div>

                                </div>

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}

export default Vulnerabilities;