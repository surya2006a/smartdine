const mongoose = require("mongoose");

const loyaltyTransactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            default: null,      // removed required:true — redemption creates with null first
        },

        type: {
            type: String,
            enum: ["earned", "redeemed"],
            required: true,
        },

        points: {
            type: Number,
            required: true,
            min: 1,
        },

        balanceAfter: {
            type: Number,
            required: true,
        },

        description: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("LoyaltyTransaction", loyaltyTransactionSchema);