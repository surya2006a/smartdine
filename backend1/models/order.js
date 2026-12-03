// models/order.js
// Changes from previous version:
//   + paymentMethod       — "cod" | "online" (default: "cod")
//   + paymentStatus       — "pending" | "paid" (default: "pending")
//   + razorpayOrderId     — Razorpay order_id (set after successful payment)
//   + razorpayPaymentId   — Razorpay payment_id (set after successful payment)
//   + razorpaySignature   — Razorpay HMAC signature (set after successful payment)
//   + paidAt              — timestamp of successful payment
// Everything else is UNCHANGED.

const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        items: [
            {
                food:     { type: mongoose.Schema.Types.ObjectId, ref: "Food" },
                name:     String,
                price:    Number,
                quantity: Number,
                selectedAddOns: [{ name: String, price: Number }],
            },
        ],

        totalAmount: {
            type: Number,
            required: true,
        },

        orderType: {
            type: String,
            enum: ["dine-in", "delivery"],
            required: [true, "Order type is required"],
        },

        deliveryAddress: {
            label:   String,
            address: String,
            city:    String,
            state:   String,
            pincode: String,
        },

        couponCode:     { type: String, default: null },
        discountAmount: { type: Number, default: 0 },

        // Loyalty points
        pointsEarned:   { type: Number, default: 0 },
        pointsRedeemed: { type: Number, default: 0 },

        // Payment details (NEW)
        paymentMethod:     { type: String, enum: ["cod", "online"], default: "cod" },
        paymentStatus:     { type: String, enum: ["pending", "paid"],  default: "pending" },
        razorpayOrderId:   { type: String, default: null },   // Razorpay order_id
        razorpayPaymentId: { type: String, default: null },   // Razorpay payment_id
        razorpaySignature: { type: String, default: null },   // HMAC signature (proof of valid payment)
        paidAt:            { type: Date,   default: null },   // timestamp of successful payment

        status: {
            type: String,
            enum: ["Pending", "Preparing", "Out For Delivery", "Delivered", "Cancelled"],
            default: "Pending",
        },

        cancelledAt: { type: Date, default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
