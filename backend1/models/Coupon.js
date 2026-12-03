// models/Coupon.js  — NEW FILE
// Stores discount coupons created by the owner.
// discountType: "flat"    → subtract discountValue rupees from total
// discountType: "percent" → subtract (discountValue % of total) from total

const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, "Coupon code is required"],
            unique: true,
            uppercase: true,   // always stored as uppercase so SAVE10 === save10
            trim: true,
        },

        discountType: {
            type: String,
            enum: ["flat", "percent"],
            required: [true, "Discount type is required"],
        },

        // flat: rupee amount  |  percent: 1-100
        discountValue: {
            type: Number,
            required: [true, "Discount value is required"],
            min: [1, "Discount value must be at least 1"],
        },

        // minimum cart total required to use this coupon
        minOrderAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        expiresAt: {
            type: Date,
            required: [true, "Expiry date is required"],
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Coupon", couponSchema);
