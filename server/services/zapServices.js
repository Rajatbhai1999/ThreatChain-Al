const axios = require("axios");

const ZAP_API_URL =
    process.env.ZAP_API_URL || "http://127.0.0.1:8080";

const ZAP_API_KEY = process.env.ZAP_API_KEY;

const zapClient = axios.create({
    baseURL: ZAP_API_URL,
    timeout: 120000
});


// Test ZAP connection
const testZAPConnection = async () => {
    try {
        const response = await zapClient.get(
            "/JSON/core/view/version/",
            {
                params: {
                    apikey: ZAP_API_KEY
                }
            }
        );

        return {
            connected: true,
            version: response.data.version
        };

    } catch (error) {
        console.error(
            "ZAP connection failed:",
            error.response?.data || error.message
        );

        return {
            connected: false,
            error: error.message
        };
    }
};


// Start Spider Scan
const startSpider = async (targetUrl) => {
    try {
        const response = await zapClient.get(
            "/JSON/spider/action/scan/",
            {
                params: {
                    apikey: ZAP_API_KEY,
                    url: targetUrl,
                    maxChildren: 10,
                    recurse: true
                }
            }
        );

        return {
            success: true,
            scanId: response.data.scan
        };

    } catch (error) {
        console.error(
            "ZAP Spider failed:",
            error.response?.data || error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

// Get Spider scan status
const getSpiderStatus = async (scanId) => {
    try {
        const response = await zapClient.get(
            "/JSON/spider/view/status/",
            {
                params: {
                    apikey: ZAP_API_KEY,
                    scanId: scanId
                }
            }
        );

        return {
            success: true,
            status: Number(response.data.status)
        };

    } catch (error) {
        console.error(
            "ZAP Spider status failed:",
            error.response?.data || error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

// Get ZAP security alerts with pagination
const getAlerts = async (baseUrl) => {
    try {
        const response = await zapClient.get(
            "/JSON/core/view/alerts/",
            {
                params: {
                    apikey: ZAP_API_KEY,
                    baseurl: baseUrl,
                    start: 0,
                    count: 100
                }
            }
        );

        return {
            success: true,
            alerts: response.data.alerts || []
        };

    } catch (error) {
        console.error(
            "ZAP alerts retrieval failed:",
            error.response?.data || error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

module.exports = {
    testZAPConnection,
    startSpider,
    getSpiderStatus,
    getAlerts
};