// utils/notificationHelper.js
// Central place for creating notifications + sending emails.
// Adding SMS later = just add a sendSMS() call in notifyOrderStatus().

const Notification = require("../models/Notification");
const sendEmail    = require("./sendEmail");
const { emitNewNotification } = require("../socket/socketEmitter");

// Status types that trigger an email
const EMAIL_STATUSES = ["Placed", "Out For Delivery", "Delivered", "Cancelled"];

// ─── Messages per status ──────────────────────────────────────────────────────
const getNotificationMessage = (status, orderId) => {
    const short = String(orderId).slice(-6).toUpperCase();
    const messages = {
        "Placed":           `Your order #${short} has been placed successfully! We're getting it ready.`,
        "Preparing":        `Good news! Your order #${short} is now being prepared.`,
        "Out For Delivery": `Your order #${short} is on the way! Hang tight.`,
        "Delivered":        `Your order #${short} has been delivered. Enjoy your meal!`,
        "Cancelled":        `Your order #${short} has been cancelled.`,
    };
    return messages[status] || `Your order #${short} status has been updated to ${status}.`;
};

// ─── Email subjects per status ────────────────────────────────────────────────
const getEmailSubject = (status) => {
    const subjects = {
        "Placed":           "Order Confirmed!",
        "Out For Delivery": "Your Order is On the Way!",
        "Delivered":        "Order Delivered — Enjoy!",
        "Cancelled":        "Order Cancelled",
    };
    return subjects[status] || "Order Update";
};

// ─── Main function — call this after every order status change ────────────────
// user: full User document (needs email)
// order: full Order document
// status: the NEW status being set
const notifyOrderStatus = async (user, order, status) => {
    try {
        const message = getNotificationMessage(status, order._id);

        // 1. Always save to DB
        const notification = await Notification.create({
            user:    user._id,
            order:   order._id,
            message,
            type:    status,
        });

        // 2. Send email only for selected statuses
        if (EMAIL_STATUSES.includes(status)) {
            try {
                await sendEmail({
                    to:      user.email,
                    subject: getEmailSubject(status),
                    text:    message,
                });

                // Mark email as sent on the notification
                notification.emailSent = true;
                await notification.save();
            } catch (emailErr) {
                // Email failure should never break the order flow
                console.error("Notification email failed:", emailErr.message);
            }
        }

        emitNewNotification(user._id, notification.toObject());

        return notification;
    } catch (err) {
        // Notification failure should never break the order flow
        console.error("Notification creation failed:", err.message);
    }
};

module.exports = { notifyOrderStatus };
