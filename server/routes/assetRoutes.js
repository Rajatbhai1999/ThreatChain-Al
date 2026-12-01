const express = require("express");

const {
    createAsset,
    getAssets,
    getAssetById,
    updateAsset,
    deleteAsset
} = require("../controllers/assetController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All asset routes are protected
router.use(authMiddleware);

// Create asset
router.post("/", createAsset);

// Get all assets
router.get("/", getAssets);

// Get single asset
router.get("/:id", getAssetById);

// Update asset
router.put("/:id", updateAsset);

// Delete asset
router.delete("/:id", deleteAsset);

module.exports = router;