require("dotenv").config();

const {
    getRecordCount,
    CONTRACT_ADDRESS
} = require("./services/blockchainService");

async function test() {
    try {
        console.log("Contract:", CONTRACT_ADDRESS);

        const count = await getRecordCount();

        console.log("Current blockchain records:", count);

        console.log("Blockchain connection successful!");
    } catch (error) {
        console.error("Blockchain connection failed:");
        console.error(error.message);
    }
}

test();