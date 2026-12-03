const Coupon = require("../models/Coupon");
const User = require("../models/User");

// ─── POST /api/coupons  (owner only) ─────────────────────────────────────────
const createCoupon = async (req, res) => {
    try {
        const { code, discountType, discountValue, minOrderAmount, expiresAt } = req.body;

        const coupon = await Coupon.create({
            code,
            discountType,
            discountValue,
            minOrderAmount,
            expiresAt,
        });

        res.status(201).json(coupon);
    } catch (error) {
        // Duplicate coupon code lands here as error.code === 11000
        if (error.code === 11000) {
            return res.status(409).json({ message: "Coupon code already exists" });
        }
        res.status(500).json({ message: error.message });
    }
};

// ─── GET /api/coupons  (owner only) ──────────────────────────────────────────
const getAllCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });

        res.status(200).json(coupons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ─── PUT /api/coupons/:id  (customer only) ──────────────────────────────────────

const getAvailableCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find({
            isActive: true,
            expiresAt: { $gt: new Date() },
        }).select(
            "code discountType discountValue minOrderAmount expiresAt"
        );

        const user = await User.findById(req.user._id)
            .select("usedCoupons");

        const couponsWithStatus = coupons.map((coupon) => ({
            ...coupon.toObject(),
            used: user.usedCoupons.includes(
                coupon.code.toUpperCase()
            ),
        }));

        res.status(200).json(couponsWithStatus);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// ─── PUT /api/coupons/:id  (owner only) ──────────────────────────────────────


const updateCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: "Coupon not found" });
        }

        const { code, discountType, discountValue, minOrderAmount, expiresAt, isActive } = req.body;

        if (code          !== undefined) coupon.code          = code;
        if (discountType  !== undefined) coupon.discountType  = discountType;
        if (discountValue !== undefined) coupon.discountValue = discountValue;
        if (minOrderAmount !== undefined) coupon.minOrderAmount = minOrderAmount;
        if (expiresAt     !== undefined) coupon.expiresAt     = expiresAt;
        if (isActive      !== undefined) coupon.isActive      = isActive;

        await coupon.save();

        res.status(200).json(coupon);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE /api/coupons/:id  (owner only) ───────────────────────────────────
const deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: "Coupon not found" });
        }

        await coupon.deleteOne();

        res.status(200).json({ message: "Coupon deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── POST /api/coupons/validate  (customer, no DB write) ─────────────────────
// Lets the frontend show the discounted price before the user confirms checkout.
// Body: { code, orderTotal }
// Returns: { discountAmount, finalAmount }
const validateCoupon = async (req, res) => {
    try {
        const { code, orderTotal } = req.body;

        if (!code || orderTotal === undefined) {
            return res.status(400).json({ message: "code and orderTotal are required" });
        }

        const result = await applyCouponLogic(code, Number(orderTotal));

        if (!result.valid) {
            return res.status(400).json({ message: result.message });
        }

        res.status(200).json({
            discountAmount: result.discountAmount,
            finalAmount:    result.finalAmount,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Shared helper ────────────────────────────────────────────────────────────
// Used by validateCoupon above AND by orderController.placeOrder.
// Returns { valid, coupon, discountAmount, finalAmount, message }
const applyCouponLogic = async (code, orderTotal) => {
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
        return { valid: false, message: "Coupon not found" };
    }

    if (!coupon.isActive) {
        return { valid: false, message: "Coupon is no longer active" };
    }

    if (new Date() > coupon.expiresAt) {
        return { valid: false, message: "Coupon has expired" };
    }

    if (orderTotal < coupon.minOrderAmount) {
        return {
            valid: false,
            message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
        };
    }

    let discountAmount = 0;

    if (coupon.discountType === "flat") {
        discountAmount = coupon.discountValue;
    } else {
        // percent
        discountAmount = (orderTotal * coupon.discountValue) / 100;
    }

    // Never discount more than the order total
    discountAmount = Math.min(discountAmount, orderTotal);

    const finalAmount = orderTotal - discountAmount;

    return { valid: true, coupon, discountAmount, finalAmount };
};

module.exports = {
    createCoupon,
    getAllCoupons,
    getAvailableCoupons,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
    applyCouponLogic,   // exported so orderController can import it
};
