const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const RPC_URL =
    process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545";

const CONTRACT_ADDRESS =
    process.env.THREATCHAIN_CONTRACT_ADDRESS ||
    "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;

if (!PRIVATE_KEY) {
    console.warn(
        "WARNING: DEPLOYER_PRIVATE_KEY is not set. Blockchain write operations will fail."
    );
}

const provider = new ethers.JsonRpcProvider(RPC_URL);

const artifactPath = path.join(
    __dirname,
    "../../blockchain/artifacts/blockchain/contracts/ThreatChain.sol/ThreatChain.json"
);

const artifact = JSON.parse(
    fs.readFileSync(artifactPath, "utf8")
);

const wallet = PRIVATE_KEY
    ? new ethers.Wallet(PRIVATE_KEY, provider)
    : null;

const contract = wallet
    ? new ethers.Contract(
          CONTRACT_ADDRESS,
          artifact.abi,
          wallet
      )
    : new ethers.Contract(
          CONTRACT_ADDRESS,
          artifact.abi,
          provider
      );

async function recordAssessment(
    scanId,
    targetUrl,
    reportHash
) {
    if (!wallet) {
        throw new Error(
            "DEPLOYER_PRIVATE_KEY is not configured."
        );
    }

    const tx = await contract.recordAssessment(
        scanId,
        targetUrl,
        reportHash
    );

    const receipt = await tx.wait();

    return {
        transactionHash: receipt.hash,
        contractAddress: CONTRACT_ADDRESS
    };
}

async function getRecord(recordId) {
    const record = await contract.getRecord(recordId);

    return {
        scanId: record[0],
        targetUrl: record[1],
        reportHash: record[2],
        timestamp: Number(record[3]),
        recordedBy: record[4]
    };
}

async function getRecordCount() {
    const count = await contract.getRecordCount();

    return Number(count);
}

module.exports = {
    recordAssessment,
    getRecord,
    getRecordCount,
    CONTRACT_ADDRESS
};