const crypto = require("crypto");

function generateReportHash(scan) {
    const reportData = {
        scanId: scan._id.toString(),
        targetUrl: scan.targetUrl,
        status: scan.status,
        vulnerabilities: scan.vulnerabilities || []
    };

    const stableData = JSON.stringify(reportData);

    return crypto
        .createHash("sha256")
        .update(stableData)
        .digest("hex");
}

module.exports = {
    generateReportHash
};