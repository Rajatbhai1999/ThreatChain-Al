import React, { useEffect, useState } from "react";
import { getScans, getScanReport, analyzeScan } from "./dashboardApi";

function AIAnalysis() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState("");

  const loadAnalysis = async () => {
    try {
      setLoading(true);

      const scansResponse = await getScans();
      const scans = scansResponse.data.scans || [];

      const completedScan = scans.find(
        (scan) => scan.status === "completed"
      );

      if (!completedScan) {
        setReport(null);
        return;
      }

      const reportResponse = await getScanReport(completedScan._id);

      setReport(reportResponse.data);
    } catch (error) {
      console.error("AI Analysis loading error:", error);
      setMessage("Unable to load AI analysis.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, []);

  const handleAnalyze = async () => {
    if (!report?.scanId) return;

    try {
      setAnalyzing(true);
      setMessage("AI analysis is running...");

      const response = await analyzeScan(report.scanId, 5);

      setMessage(
        `${response.data.totalAnalyzed || 0} vulnerabilities analyzed successfully.`
      );

      await loadAnalysis();
    } catch (error) {
      console.error("AI analysis error:", error);

      setMessage(
        error.response?.data?.message ||
          "AI analysis failed."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="ai-analysis-page">
        <div className="page-loading">
          Loading AI analysis...
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="ai-analysis-page">
        <div className="page-header">
          <h1>AI Analysis</h1>
          <p>
            AI-powered vulnerability analysis using local Ollama.
          </p>
        </div>

        <div className="empty-state">
          <h3>No completed scan found</h3>
          <p>
            Run a security scan first to generate AI analysis.
          </p>
        </div>
      </div>
    );
  }

  const total = report.totalVulnerabilities || 0;
  const analyzed = report.aiAnalyzed || 0;
  const remaining = report.aiRemaining || 0;

  const progress =
    total > 0
      ? Math.round((analyzed / total) * 100)
      : 0;

  const analyzedVulnerabilities =
    (report.vulnerabilities || []).filter(
      (vulnerability) => vulnerability.aiAnalysis
    );

  return (
    <div className="ai-analysis-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>AI Analysis</h1>
          <p>
            AI-powered security analysis using local Ollama
            and Qwen3 1.7B.
          </p>
        </div>

        <div className="ai-engine-status">
          <span className="status-dot"></span>
          AI Online
        </div>
      </div>


      {/* Summary */}
      <div className="ai-summary">

        <div className="ai-summary-card">
          <span>Total Findings</span>
          <strong>{total}</strong>
        </div>

        <div className="ai-summary-card">
          <span>AI Analyzed</span>
          <strong>{analyzed}</strong>
        </div>

        <div className="ai-summary-card">
          <span>Remaining</span>
          <strong>{remaining}</strong>
        </div>

        <div className="ai-summary-card">
          <span>Progress</span>
          <strong>{progress}%</strong>
        </div>

      </div>


      {/* Progress */}
      <div className="ai-progress-panel">

        <div className="ai-progress-header">
          <div>
            <h3>AI Analysis Progress</h3>
            <p>
              {analyzed} of {total} vulnerabilities analyzed
            </p>
          </div>

          <button
            className="ai-analyze-button"
            onClick={handleAnalyze}
            disabled={analyzing || remaining === 0}
          >
            {analyzing
              ? "Analyzing..."
              : remaining === 0
              ? "Analysis Complete"
              : "Analyze 5 Findings"}
          </button>
        </div>

        <div className="ai-progress-bar">
          <div
            className="ai-progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {message && (
          <div className="ai-message">
            {message}
          </div>
        )}

      </div>


      {/* AI Findings */}
      <div className="ai-findings-section">

        <div className="section-title">
          <h2>AI Analyzed Findings</h2>
          <span>{analyzedVulnerabilities.length} findings</span>
        </div>

        {analyzedVulnerabilities.length === 0 ? (
          <div className="empty-state">
            <h3>No AI analysis available</h3>
            <p>
              Click "Analyze 5 Findings" to start local AI analysis.
            </p>
          </div>
        ) : (
          <div className="ai-findings-list">

            {analyzedVulnerabilities.map(
              (vulnerability, index) => {

                const ai =
                  vulnerability.aiAnalysis;

                return (
                  <div
                    className="ai-finding-card"
                    key={index}
                  >

                    <div className="ai-finding-header">

                      <div>
                        <h3>
                          {vulnerability.title}
                        </h3>

                        <p className="finding-url">
                          {vulnerability.method}{" "}
                          {vulnerability.url}
                        </p>
                      </div>

                      <span className="ai-priority-large">
                        {ai.priority}
                      </span>

                    </div>


                    <div className="ai-finding-grid">

                      <div>
                        <span>Severity Reason</span>
                        <p>
                          {ai.severityReason}
                        </p>
                      </div>

                      <div>
                        <span>Business Impact</span>
                        <p>
                          {ai.businessImpact}
                        </p>
                      </div>

                      <div>
                        <span>Technical Explanation</span>
                        <p>
                          {ai.technicalExplanation}
                        </p>
                      </div>

                      <div>
                        <span>Recommended Fix</span>
                        <p>
                          {ai.recommendedFix}
                        </p>
                      </div>

                    </div>


                    <div className="ai-finding-footer">

                      <span>
                        False Positive:{" "}
                        <strong>
                          {ai.falsePositiveLikelihood}
                        </strong>
                      </span>

                      <span>
                        AI Confidence:{" "}
                        <strong>
                          {ai.confidence}
                        </strong>
                      </span>

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default AIAnalysis;