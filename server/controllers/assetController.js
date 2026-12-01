const Asset = require("../models/Asset");

// CREATE ASSET
const createAsset = async (req, res) => {
    try {
        const {
            organizationName,
            websiteName,
            url,
            description,
            status
        } = req.body;

        // Validate required fields
        if (!organizationName || !websiteName || !url) {
            return res.status(400).json({
                success: false,
                message: "Organization name, website name and URL are required"
            });
        }

        // Create asset for logged-in user
        const asset = await Asset.create({
            organizationName,
            websiteName,
            url,
            description,
            status: status || "active",
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Asset created successfully",
            asset
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET ALL ASSETS
const getAssets = async (req, res) => {
    try {
        const assets = await Asset.find({
            createdBy: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: assets.length,
            assets
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// GET SINGLE ASSET
const getAssetById = async (req, res) => {
    try {
        const asset = await Asset.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            });
        }

        res.status(200).json({
            success: true,
            asset
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// UPDATE ASSET
const updateAsset = async (req, res) => {
    try {
        const asset = await Asset.findOne({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            });
        }

        const {
            organizationName,
            websiteName,
            url,
            description,
            status
        } = req.body;

        asset.organizationName =
            organizationName ?? asset.organizationName;

        asset.websiteName =
            websiteName ?? asset.websiteName;

        asset.url =
            url ?? asset.url;

        asset.description =
            description ?? asset.description;

        asset.status =
            status ?? asset.status;

        await asset.save();

        res.status(200).json({
            success: true,
            message: "Asset updated successfully",
            asset
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// DELETE ASSET
const deleteAsset = async (req, res) => {
    try {
        const asset = await Asset.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user.id
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Asset deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports = {
    createAsset,
    getAssets,
    getAssetById,
    updateAsset,
    deleteAsset
};