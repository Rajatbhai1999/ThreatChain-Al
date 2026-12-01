require("dotenv").config();

const {
    recordAssessment,
    getRecord,
    getRecordCount
} = require("./services/blockchainService");

async function test() {
    try {
        console.log("Recording test security assessment...");

        const result = await recordAssessment(
            "TEST-SCAN-001",
            "http://localhost:3000",
            "abc123testhash"
        );

        console.log("Transaction successful!");
        console.log("Transaction Hash:", result.transactionHash);
        console.log("Contract Address:", result.contractAddress);

        const count = await getRecordCount();

        console.log("Total blockchain records:", count);

        const record = await getRecord(count - 1);

        console.log("\nBlockchain Record:");
        console.log(record);

    } catch (error) {
        console.error("Blockchain write failed:");
        console.error(error);
    }
}

test();