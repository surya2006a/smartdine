// controllers/analyticsController.js — NEW FILE
// GET /api/analytics?startDate=2024-01-01&endDate=2024-01-31
// All queries scoped to the owner-provided date range.

const Order = require("../models/order");
// const User  = require("../models/User");

const getAnalytics = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                message: "startDate and endDate are required (format: YYYY-MM-DD)",
            });
        }

        const start = new Date(startDate);
        const end   = new Date(endDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        if (isNaN(start) || isNaN(end)) {
            return res.status(400).json({ message: "Invalid date format. Use YYYY-MM-DD" });
        }

        if (end < start) {
            return res.status(400).json({ message: "endDate cannot be before startDate" });
        }

        const dateFilter = {
            createdAt: { $gte: start, $lte: end },
        };

        // ── Run all aggregations in parallel ──────────────────────────────────
        const [
            orderStats,
            topFoods,
            totalCustomers,
            ordersByStatus,
        ] = await Promise.all([

            // Total orders + revenue in range
            Order.aggregate([
                { $match: { ...dateFilter, status: { $ne: "Cancelled" } } },
                {
                    $group: {
                        _id:          null,
                        totalOrders:  { $sum: 1 },
                        totalRevenue: { $sum: "$totalAmount" },
                    },
                },
            ]),

            // Top 5 selling food items by quantity
            Order.aggregate([
                { $match: { ...dateFilter, status: { $ne: "Cancelled" } } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id:           "$items.food",
                        name:          { $first: "$items.name" },
                        totalQuantity: { $sum: "$items.quantity" },
                        totalRevenue:  { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
                    },
                },
                { $sort: { totalQuantity: -1 } },
                { $limit: 5 },
            ]),

            // Unique customers who placed orders in range
            Order.distinct("user", {
                ...dateFilter,
                status: { $ne: "Cancelled" },
            }),

            // Orders broken down by status
            Order.aggregate([
                { $match: dateFilter },
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
        ]);

        const stats = orderStats[0] || { totalOrders: 0, totalRevenue: 0 };

        // Format ordersByStatus into a clean object
        
        const statusBreakdown = {
            Pending: 0,
            Preparing: 0,
            "Out For Delivery": 0,
            Delivered: 0,
            Cancelled: 0,
        };

        ordersByStatus.forEach((s) => {
            statusBreakdown[s._id] = s.count;
        });

        res.status(200).json({
            period: {
                startDate: start.toISOString().split("T")[0],
                endDate:   end.toISOString().split("T")[0],
            },
            totalOrders:    stats.totalOrders,
            totalRevenue:   Math.round(stats.totalRevenue * 100) / 100,
            totalCustomers: totalCustomers.length,
            statusBreakdown,
            topSellingFoods: topFoods,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAnalytics };
