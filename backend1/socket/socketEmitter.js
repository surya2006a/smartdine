const Order = require("../models/order");
const { getIO } = require("./socketInstance");

const safeEmit = (room, event, data) => {
    try {
        const io = getIO();
        if (!io) return;
        io.to(room).emit(event, data);
    } catch (err) {
        console.error(`Socket emit failed [${event}]:`, err.message);
    }
};

const populateOrderForAdmin = async (order) => {
    return Order.findById(order._id)
        .populate("user", "name email loyaltyPoints")
        .lean();
};

const emitOrderPlaced = async (order) => {
    try {
        const populated = await populateOrderForAdmin(order);
        if (!populated) return;
        safeEmit("admin", "order_placed", populated);
    } catch (err) {
        console.error("Socket emit failed [order_placed]:", err.message);
    }
};

const emitOrdersUpdated = async (order) => {
    try {
        const populated = await populateOrderForAdmin(order);
        if (!populated) return;
        safeEmit("admin", "orders_updated", populated);
    } catch (err) {
        console.error("Socket emit failed [orders_updated]:", err.message);
    }
};

const emitOrderStatusUpdated = (order) => {
    try {
        const userId = order.user?._id ?? order.user;
        safeEmit(`user:${userId}`, "order_status_updated", {
            orderId: String(order._id),
            status:  order.status,
            order,
        });
    } catch (err) {
        console.error("Socket emit failed [order_status_updated]:", err.message);
    }
};

const emitNewNotification = (userId, notification) => {
    try {
        safeEmit(`user:${userId}`, "new_notification", notification);
    } catch (err) {
        console.error("Socket emit failed [new_notification]:", err.message);
    }
};

module.exports = {
    emitOrderPlaced,
    emitOrdersUpdated,
    emitOrderStatusUpdated,
    emitNewNotification,
};
