// controllers/notificationController.js — NEW FILE

const Notification = require("../models/Notification");

// ─── GET /api/notifications ───────────────────────────────────────────────────
// Returns all notifications for the logged-in customer, newest first.
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET /api/notifications/unread-count ─────────────────────────────────────
const getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            user:   req.user._id,
            isRead: false,
        });

        res.status(200).json({ unreadCount: count });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── PUT /api/notifications/:id/read ─────────────────────────────────────────
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id:  req.params.id,
            user: req.user._id,     // ensure ownership
        });

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        notification.isRead = true;
        await notification.save();

        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── PUT /api/notifications/mark-all-read ────────────────────────────────────
const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { user: req.user._id, isRead: false },
            { isRead: true }
        );

        res.status(200).json({ message: "All notifications marked as read" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE /api/notifications/:id ───────────────────────────────────────────
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id:  req.params.id,
            user: req.user._id,
        });

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        await notification.deleteOne();

        res.status(200).json({ message: "Notification deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};
