const express = require("express");

const {
    recordScanOnBlockchain,
    getBlockchainRecord
} = require("../controllers/blockchainController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/record/:scanId", recordScanOnBlockchain);

router.get("/record/:scanId", getBlockchainRecord);

module.exports = router;
