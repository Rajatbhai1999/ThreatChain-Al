import React, { useEffect, useState } from "react";
import AIAnalysis from "./AIAnalysis";
import Reports from "./Reports";
import SecurityScans from "./SecurityScans";
import "./App.css";
import Login from "./Login";

import Vulnerabilities from "./Vulnerabilities";
import Assets from "./Assets";
import Settings from "./Settings";
import {
  getAssets,
  getScans,
  getScanReport,
  startScan,
  getScanStatus,
  getScanAlerts,
  analyzeScan
} from "./dashboardApi";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [startingScan, setStartingScan] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [scanProgress, setScanProgress] = useState(0);
  const [assets, setAssets] = useState([]);
  const [scans, setScans] = useState([]);
  const [latestReport, setLatestReport] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiProgress, setAiProgress] = useState(0);
  const [activePage, setActivePage] = useState("dashboard");
  const [accountOpen, setAccountOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAccountOpen(false);
    setUser(null);
  };

  const handleAIAnalysis = async () => {
    if (!scans.length) {
      setAiMessage("No scans available for AI analysis.");
      return;
    }

    const latestScan = scans[0];

    if (latestScan.status !== "completed") {
      setAiMessage("Please wait until the latest scan is completed.");
      return;
    }

    try {
      setAnalyzingAI(true);
      setAiProgress(0);
      setAiMessage("Qwen 1.7B is analyzing vulnerabilities...");

      const response = await analyzeScan(latestScan._id, 5);

      console.log("AI analysis:", response.data);

      const reportResponse = await getScanReport(latestScan._id);

      setLatestReport(reportResponse.data);

      const analyzed = reportResponse.data.aiAnalyzed || 0;
      const total = reportResponse.data.totalVulnerabilities || 0;

      setAiProgress(total ? Math.round((analyzed / total) * 100) : 0);

      setAiMessage(
        `AI analysis completed: ${analyzed} / ${total} vulnerabilities analyzed.`
      );

      // Refresh scans so AI count updates in Recent Scans
      const scansResponse = await getScans();
      setScans(scansResponse.data.scans || []);

    } catch (error) {
      console.error("AI analysis error:", error);

      setAiMessage(
        error.response?.data?.message ||
        error.message ||
        "AI analysis failed."
      );
    } finally {
      setAnalyzingAI(false);
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoadingDashboard(true);

        const [assetsResponse, scansResponse] = await Promise.all([
          getAssets(),
          getScans()
        ]);

        const assetsData = assetsResponse.data;
        const scansData = scansResponse.data;

        setAssets(assetsData.assets || []);
        setScans(scansData.scans || []);

        const latestScan = scansData.scans?.[0];

        if (latestScan?._id) {
          const reportResponse = await getScanReport(latestScan._id);

          setLatestReport(reportResponse.data);
        }

      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoadingDashboard(false);
      }
    };

    loadDashboard();

  }, [user]);

  const handleStartScan = async () => {
    if (!assets.length) {
      setScanMessage("No assets available to scan.");
      return;
    }

    try {
      setStartingScan(true);
      setScanProgress(0);
      setScanMessage("Starting OWASP ZAP scan...");

      const response = await startScan(assets[0]._id);

      const scanId = response.data.scanId;

      if (!scanId) {
        throw new Error("Scan ID was not returned by server.");
      }

      setScanMessage("Scan started. ZAP is scanning...");

      const pollScan = async () => {
        try {
          const statusResponse = await getScanStatus(scanId);
          const scanData = statusResponse.data;

          console.log("Scan status:", scanData);

          const progress = Number(scanData.progress || 0);
          setScanProgress(progress);

          if (scanData.status === "completed") {
            setScanProgress(100);
            setScanMessage("Scan completed. Fetching vulnerabilities...");

            await getScanAlerts(scanId);

            setScanMessage("Scan completed successfully.");

            setStartingScan(false);

            // Refresh dashboard
            const [assetsResponse, scansResponse] = await Promise.all([
              getAssets(),
              getScans()
            ]);

            setAssets(assetsResponse.data.assets || []);
            setScans(scansResponse.data.scans || []);

            const reportResponse = await getScanReport(scanId);
            setLatestReport(reportResponse.data);

            return;
          }

          if (scanData.status === "failed") {
            setScanMessage("Scan failed.");
            setStartingScan(false);
            return;
          }

          setTimeout(pollScan, 2000);

        } catch (error) {
          console.error("Scan status error:", error);

          setScanMessage(
            error.response?.data?.message ||
            "Unable to check scan status."
          );

          setStartingScan(false);
        }
      };

      pollScan();

    } catch (error) {
      console.error("Start scan error:", error);

      setScanMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to start scan."
      );

      setStartingScan(false);
    }
  };

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const totalVulnerabilities =
    latestReport?.totalVulnerabilities || 0;

  const aiAnalyzed =
    latestReport?.aiAnalyzed || 0;

  const summary =
    latestReport?.summary || {
      high: 0,
      medium: 0,
      low: 0,
      informational: 0
    };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">🛡️</div>
          <div>
            <h2>ThreatChain</h2>
            <span>AI SECURITY</span>
          </div>
        </div>

        <nav className="nav">
          <div className="nav-section">MAIN</div>

          <div
            className={`nav-item ${
              activePage === "dashboard" ? "active" : ""
            }`}
            onClick={() => setActivePage("dashboard")}
          >
          <span>▦</span>
          Dashboard
          </div>

          <button
            className={`nav-item ${activePage === "assets" ? "active" : ""}`}
            onClick={() => setActivePage("assets")}
          >
            <span>◈</span>
            Assets
          </button>

          <div
              className={`nav-item ${
                activePage === "security-scans" ? "active" : ""
              }`}
              onClick={() => setActivePage("security-scans")}
            >
            <span>⌁</span>
            Security Scans
            </div>

            <div
              className={`nav-item ${
                activePage === "vulnerabilities" ? "active" : ""
              }`}
              onClick={() => setActivePage("vulnerabilities")}
            >
            <span>⚠</span>
            Vulnerabilities
            </div>

          <div className="nav-section">INTELLIGENCE</div>

          <div
            className={`nav-item ${
              activePage === "ai-analysis" ? "active" : ""
            }`}
            onClick={() => setActivePage("ai-analysis")}
          >
            <span>✦</span>
            AI Analysis
          </div>

          <div
            className={`nav-item ${
              activePage === "reports" ? "active" : ""
            }`}
            onClick={() => setActivePage("reports")}
          >
          <span>▤</span>
          Reports
          </div>

          <div className="nav-section">SYSTEM</div>

          <button
            className={`nav-item ${activePage === "settings" ? "active" : ""}`}
            onClick={() => setActivePage("settings")}
          >
            <span>⚙</span>
            Settings
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection">
            <span className="status-dot"></span>
            <div>
              <strong>System Online</strong>
              <small>All services operational</small>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">

        {activePage === "settings" ? (
          <Settings />
        ) : activePage === "assets" ? (
          <Assets />
        ) : activePage === "security-scans" ? (
          <SecurityScans />
        ) : activePage === "vulnerabilities" ? (
          <Vulnerabilities />
        ) : activePage === "ai-analysis" ? (
          <AIAnalysis />
        ) : activePage === "reports" ? (
          <Reports />
        ) : (
        <>



        {/* Header */}
        <header className="header">
          <div>
            <h1>Security Dashboard</h1>
            <p>Monitor, scan and analyze your security infrastructure.</p>
          </div>

          <div className="header-right">
            <div className="notification">🔔</div>

            <button
              className="profile profile-trigger"
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account information"
            >
              <div className="avatar">R</div>
              <div>
                <strong>{user.name || "User"}</strong>
                <small>{user.role || "Security Analyst"}</small>
              </div>
              <span className="profile-chevron">⌄</span>
            </button>
          </div>
        </header>

        {accountOpen && (
          <div className="account-modal-overlay" role="presentation" onClick={() => setAccountOpen(false)}>
            <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title" onClick={(event) => event.stopPropagation()}>
              <button className="account-close" type="button" onClick={() => setAccountOpen(false)} aria-label="Close account information">×</button>
              <div className="account-avatar">{(user.name || "U").charAt(0).toUpperCase()}</div>
              <h2 id="account-title">Account information</h2>
              <p className="account-subtitle">Your active ThreatChain workspace session.</p>
              <dl className="account-details">
                <div><dt>Name</dt><dd>{user.name || "Not set"}</dd></div>
                <div><dt>Email</dt><dd>{user.email || "Not set"}</dd></div>
                <div><dt>Role</dt><dd>{user.role || "user"}</dd></div>
                <div><dt>Account ID</dt><dd>{user.id || "Not available"}</dd></div>
              </dl>
              <button className="logout-button" type="button" onClick={handleLogout}>Log out</button>
            </section>
          </div>
        )}

        {/* Quick Action */}
        <section className="hero">
          <div>
            <span className="hero-label">AI-POWERED SECURITY</span>
            <h2>Protect your digital assets.</h2>
            <p>
              Detect vulnerabilities with OWASP ZAP and analyze threats
              using local AI intelligence.
            </p>
          </div>

          <button
            className="scan-btn"
            onClick={handleStartScan}
            disabled={startingScan}
          >
            {startingScan ? "Scanning..." : "+ Start New Scan"}
          </button>

          {scanMessage && (
            <div className="scan-message">
              {scanMessage}
            </div>
          )}

          {startingScan && (
            <div className="scan-progress">
              <div className="scan-progress-bar">
                <div
                  className="scan-progress-fill"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>

              <span>{scanProgress}%</span>
            </div>
          )}
        </section>

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <div className="stat-icon blue">◈</div>
            <div>
              <span>Total Assets</span>
              <strong>{assets.length}</strong>
              <small>Registered assets</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">⌁</div>
            <div>
              <span>Total Scans</span>
              <strong>{scans.length}</strong>
              <small>Security scans</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">⚠</div>
            <div>
              <span>Vulnerabilities</span>
              <strong>{totalVulnerabilities}</strong>
              <small>Detected findings</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✦</div>
            <div>
              <span>AI Analyzed</span>
              <strong>{aiAnalyzed}</strong>
              <small>AI assessments</small>
            </div>
          </div>

        </section>

        {/* Content Grid */}
        <section className="content-grid">

          {/* Recent Scans */}
          <div className="panel scans-panel">
            <div className="panel-header">
              <div>
                <h3>Recent Security Scans</h3>
                <p>Your latest vulnerability assessments</p>
              </div>

              <button className="view-button" type="button" onClick={() => setActivePage("security-scans")}>
                View All
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Target</th>
                    <th>Status</th>
                    <th>Findings</th>
                    <th>AI Analysis</th>
                  </tr>
                </thead>

                <tbody>
                  {scans.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        No scans found.
                      </td>
                    </tr>
                  ) : (
                    scans.slice(0, 5).map((scan) => {

                      const scanVulnerabilities =
                        scan.vulnerabilities?.length || 0;

                      const scanAIAnalyzed =
                        scan.vulnerabilities?.filter(
                          (vulnerability) => vulnerability.aiAnalysis
                        ).length || 0;

                      return (
                        <tr key={scan._id}>

                          <td>
                            <div className="target">

                              <div className="target-icon">
                                🌐
                              </div>

                              <div>
                                <strong>
                                  {scan.asset?.websiteName ||
                                    "Security Target"}
                                </strong>

                                <small>
                                  {scan.targetUrl}
                                </small>
                              </div>

                            </div>
                          </td>

                          <td>
                            <span
                              className={`badge ${
                                scan.status === "completed"
                                  ? "completed"
                                  : ""
                              }`}
                            >
                              ● {scan.status}
                            </span>
                          </td>

                          <td>
                            <strong>
                              {scanVulnerabilities}
                            </strong>
                          </td>

                          <td>
                            <span className="ai-badge">
                              ✦ {scanAIAnalyzed} / {scanVulnerabilities}
                            </span>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vulnerability Summary */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Vulnerability Summary</h3>
                <p>Latest scan severity distribution</p>
              </div>
            </div>

            <div className="severity-list">

              <div className="severity-row">
                <div className="severity-name">
                  <span className="severity-dot high"></span>
                  High
                </div>
                <strong>{summary.high}</strong>
              </div>

              <div className="severity-row">
                <div className="severity-name">
                  <span className="severity-dot medium"></span>
                  Medium
                </div>
                <strong>{summary.medium}</strong>
              </div>

              <div className="severity-row">
                <div className="severity-name">
                  <span className="severity-dot low"></span>
                  Low
                </div>
                <strong>{summary.low}</strong>
              </div>

              <div className="severity-row">
                <div className="severity-name">
                  <span className="severity-dot info"></span>
                  Informational
                </div>
                <strong>{summary.informational}</strong>
              </div>

            </div>
          </div>

        </section>

        {/* AI Panel */}
        <section className="panel ai-panel">
          <div className="ai-icon">✦</div>

          <div className="ai-content">
            <span>LOCAL AI SECURITY ENGINE</span>
            <h3>Threat analysis powered by Qwen</h3>
            <p>
              Vulnerabilities detected by OWASP ZAP can be analyzed locally
              using Ollama and Qwen 1.7B without sending security data to
              external AI services.
            </p>
          </div>

          <div className="ai-action-area">
            <button
              className="ai-analyze-btn"
              onClick={handleAIAnalysis}
              disabled={analyzingAI}
            >
              {analyzingAI ? "Analyzing..." : "✦ Analyze with AI"}
            </button>

            {aiMessage && (
              <div className="ai-message">
                {aiMessage}
              </div>
            )}
          </div>

          <div className="ai-status">
            <span className="status-dot"></span>
            <strong>AI Online</strong>
            <small>qwen3:1.7b</small>
          </div>
        </section>

          </>
        )}

      </main>
    </div>
  );
}

export default App;
