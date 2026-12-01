const express=require("express");
const cors=require("cors");
const helmet=require("helmet");
const morgan=require("morgan");

const authRoutes=require("./routes/authRoutes");
const assetRoutes = require("./routes/assetRoutes");
const scanRoutes = require("./routes/scanRoutes");
const blockchainRoutes = require("./routes/blockchainRoutes");

const app=express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

app.use("/api/auth",authRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/blockchain", blockchainRoutes);

app.get("/",(req,res)=>{

    res.json({
        project:"ThreatChain AI",
        status:"Running"
    });

});

module.exports=app;
