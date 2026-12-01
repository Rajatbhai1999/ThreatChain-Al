const mongoose = require("mongoose");

const scanSchema = new mongoose.Schema(
    {
        asset: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Asset",
            required: true
        },

        startedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        targetUrl: {
            type: String,
            required: true
        },

        zapScanId: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["pending", "running", "completed", "failed"],
            default: "pending"
        },

        vulnerabilities: {
            type: [
                {
                    title: {
                        type: String,
                        default: ""
                    },

                    risk: {
                        type: String,
                        default: "Informational"
                    },

                    confidence: {
                        type: String,
                        default: "Unknown"
                    },

                    url: {
                        type: String,
                        default: ""
                    },

                    method: {
                        type: String,
                        default: ""
                    },

                    parameter: {
                        type: String,
                        default: ""
                    },

                    description: {
                        type: String,
                        default: ""
                    },

                    solution: {
                        type: String,
                        default: ""
                    },

                    reference: {
                        type: String,
                        default: ""
                    },

                    cweId: {
                        type: String,
                        default: ""
                    },

                    wascId: {
                        type: String,
                        default: ""
                    },

                    aiAnalysis: {
                        type: {
                            priority: String,
                            severityReason: String,
                            technicalExplanation: String,
                            businessImpact: String,
                            recommendedFix: String,
                            falsePositiveLikelihood: String,
                            confidence: String
                        },
                        default: null
                    }
                }
            ],

            default: []
        },

        summary: {
            high: {
                type: Number,
                default: 0
            },

            medium: {
                type: Number,
                default: 0
            },

            low: {
                type: Number,
                default: 0
            },

            informational: {
                type: Number,
                default: 0
            }
        },

        error: {
            type: String,
            default: null
        },

        reportHash: {
            type: String,
            default: ""
        },

        blockchainRecordId: {
            type: String,
        default: ""
        },

        blockchainTxHash: {
            type: String,
            default: ""
        },

        blockchainRecordedAt: {
            type: Date,
            default: null
        },

        blockchainContractAddress: {
            type: String,
            default: ""
        }


    },

    {
        timestamps: true
    },


);
module.exports = mongoose.model("Scan", scanSchema);
