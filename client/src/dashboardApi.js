import API from "./api";

export const getAssets = () => {
    return API.get("/assets");
};

export const createAsset = (asset) => {
    return API.post("/assets", asset);
};

export const getScans = () => {
    return API.get("/scans");
};

export const getScanReport = (scanId) => {
    return API.get(`/scans/${scanId}/report`);
};

export const startScan = (assetId) => {
    return API.post("/scans", { assetId });
};

export const getScanStatus = (scanId) => {
    return API.get(`/scans/${scanId}/status`);
};

export const getScanAlerts = (scanId) => {
    return API.get(`/scans/${scanId}/alerts`);
};

export const analyzeScan = (scanId, limit = 5) => {
    return API.post(`/scans/${scanId}/analyze?limit=${limit}`);
};
