import { defineConfig } from "hardhat/config";
import hardhatEthers from "@nomicfoundation/hardhat-ethers";

export default defineConfig({
    plugins: [hardhatEthers],

    solidity: {
        version: "0.8.20"
    },

    paths: {
        sources: "./blockchain/contracts",
        tests: "./blockchain/test",
        cache: "./blockchain/cache",
        artifacts: "./blockchain/artifacts"
    }
});