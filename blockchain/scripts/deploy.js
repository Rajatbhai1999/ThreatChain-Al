import { ethers } from "ethers";
import fs from "fs";

async function main() {
    const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
    );

    const privateKey = process.env.DEPLOYER_PRIVATE_KEY;

    if (!privateKey) {
        throw new Error(
            "DEPLOYER_PRIVATE_KEY environment variable is not set."
        );
    }

    const wallet = new ethers.Wallet(privateKey, provider);

    const artifact = JSON.parse(
        fs.readFileSync(
            "./blockchain/artifacts/blockchain/contracts/ThreatChain.sol/ThreatChain.json",
            "utf8"
        )
    );

    const factory = new ethers.ContractFactory(
        artifact.abi,
        artifact.bytecode,
        wallet
    );

    console.log("Deploying ThreatChain...");
    console.log("Deployer:", wallet.address);

    const contract = await factory.deploy();

    await contract.waitForDeployment();

    const address = await contract.getAddress();

    console.log("---------------------------------");
    console.log("ThreatChain deployed successfully!");
    console.log("Contract address:", address);
    console.log("---------------------------------");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});