const User = require("../models/User");
const Order = require("../models/order");

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password -refreshTokens -resetPasswordToken -resetPasswordExpire");

        const usersWithStats = await Promise.all(
            users.map(async (user) => {
                const orders = await Order.find({
                    user: user._id,
                    status: { $ne: "Cancelled" },
                });

                const totalOrders = orders.length;

                const totalSpend = orders.reduce(
                    (sum, order) => sum + order.totalAmount,
                    0
                );

                return {
                    ...user.toObject(),
                    totalOrders,
                    totalSpend,
                };
            })
        );

        res.status(200).json(usersWithStats);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password -refreshTokens -resetPasswordToken -resetPasswordExpire");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const orders = await Order.find({
            user: user._id,
        }).sort({ createdAt: -1 });

        const totalOrders = orders.filter(
            (o) => o.status !== "Cancelled"
        ).length;

        const totalSpend = orders
            .filter((o) => o.status !== "Cancelled")
            .reduce((sum, order) => sum + order.totalAmount, 0);

        res.status(200).json({
            ...user.toObject(),
            totalOrders,
            totalSpend,
            orders,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
};