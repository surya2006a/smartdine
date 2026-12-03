// routes/notificationRoutes.js — NEW FILE

const express  = require("express");
const protect  = require("../middleware/authMiddleware");
const { customerOnly } = require("../middleware/roleMiddleware");

const {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
} = require("../controllers/notificationController");

const router = express.Router();

router.get(   "/",                   protect, customerOnly, getMyNotifications);
router.get(   "/unread-count",       protect, customerOnly, getUnreadCount);
router.put(   "/mark-all-read",      protect, customerOnly, markAllAsRead);
router.put(   "/:id/read",           protect, customerOnly, markAsRead);
router.delete("/:id",                protect, customerOnly, deleteNotification);

module.exports = router;
