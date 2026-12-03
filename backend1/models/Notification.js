// models/Notification.js — NEW FILE
// Stores per-user notifications for every order status change.
// emailSent flag lets us track which ones triggered an email
// so we never double-send.

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,        // we always query by user, so index this
        },

        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
        },

        // Human-readable message shown in the app
        message: {
            type: String,
            required: true,
        },

        // Which status change triggered this notification
        type: {
            type: String,
            enum: ["Placed", "Preparing", "Out For Delivery", "Delivered", "Cancelled"],
            required: true,
        },

        // Has the customer read/dismissed this notification
        isRead: {
            type: Boolean,
            default: false,
        },

        // Tracks whether an email was sent for this notification
        // (only Placed, Out For Delivery, Delivered, Cancelled trigger emails)
        emailSent: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
