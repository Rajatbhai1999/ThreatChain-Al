const express = require("express");

const {
    testZAP,
    startScan,
    getScanStatus,
    getScanAlerts,
    analyzeScan,
    getScanReport,
    getScans
} = require("../controllers/scanController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All scan routes require authentication
router.use(authMiddleware);

// Test ZAP connection
router.get("/test-zap", testZAP);

// Get all scans for logged-in user
router.get("/", getScans);

// Start Spider scan
router.post("/", startScan);

// Get Scan Status
router.get("/:id/status", getScanStatus);

// Get Scan Alerts
router.get("/:id/alerts", getScanAlerts);

// AI Analysis
router.post("/:id/analyze", analyzeScan);

// Scan Report
router.get("/:id/report", getScanReport);

module.exports = router;