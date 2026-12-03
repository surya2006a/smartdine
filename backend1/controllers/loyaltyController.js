// controllers/loyaltyController.js — NEW FILE

const LoyaltyTransaction = require("../models/LoyaltyTransaction");
const User               = require("../models/User");

// ─── GET /api/loyalty/balance ─────────────────────────────────────────────────
const getBalance = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("loyaltyPoints");

        res.status(200).json({ loyaltyPoints: user.loyaltyPoints });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET /api/loyalty/history ─────────────────────────────────────────────────
const getHistory = async (req, res) => {
    try {
        const transactions = await LoyaltyTransaction.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .populate("order", "totalAmount status createdAt");

        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getBalance, getHistory };
