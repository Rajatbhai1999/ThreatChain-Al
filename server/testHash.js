const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const Scan = require("./models/Scan");
const { generateReportHash } = require("./utils/hashUtils");

async function test() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected!");

        const scan = await Scan.findOne({
            status: "completed"
        }).sort({
            createdAt: -1
        });

        if (!scan) {
            console.log("No completed scan found.");
            process.exit(0);
        }

        console.log("\nScan ID:");
        console.log(scan._id.toString());

        console.log("\nTarget URL:");
        console.log(scan.targetUrl);

        console.log("\nVulnerabilities:");
        console.log(scan.vulnerabilities.length);

        const hash = generateReportHash(scan);

        console.log("\nSHA-256 Report Hash:");
        console.log(hash);

        console.log("\nHash length:");
        console.log(hash.length);

        await mongoose.disconnect();

    } catch (error) {
        console.error("Hash test failed:");
        console.error(error.message);

        process.exit(1);
    }
}

test();