// controllers/orderController.js
// Changes from previous version:
//   + createRazorpayOrder  â€” creates a Razorpay order, returns id+amount to frontend.
//                            Does NOT create a MongoDB Order. No payment yet.
//   + verifyAndPlaceOrder  â€” verifies Razorpay HMAC signature, then creates the
//                            MongoDB Order with all existing logic (coupon, loyalty,
//                            notifications, email). Fake payment requests are rejected.
//                            Stores razorpayOrderId, razorpayPaymentId, razorpaySignature,
//                            and paidAt on the order.
//
// UNCHANGED:
//   placeOrder, getMyOrders, getAllOrders, updateOrderStatus, cancelOrder

const Order                  = require("../models/order");
const Cart                   = require("../models/Cart");
const User                   = require("../models/User");
const LoyaltyTransaction     = require("../models/LoyaltyTransaction");
const { applyCouponLogic }   = require("./couponController");
const { notifyOrderStatus }  = require("../utils/notificationHelper");
const { emitOrderPlaced, emitOrdersUpdated, emitOrderStatusUpdated } = require("../socket/socketEmitter");
const RestaurantSettings     = require("../models/RestaurantSettings");
const { razorpay, verifyRazorpaySignature } = require("../utils/razorpayHelper");

// â”€â”€â”€ Shared order-building logic â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Extracted so both placeOrder (COD) and verifyAndPlaceOrder (online) reuse it
// without duplication. Returns the created Order document.
const buildAndCreateOrder = async (userId, { orderType, addressId, couponCode, pointsToRedeem }, paymentDetails = null) => {
    const settings = await RestaurantSettings.findOne();

    if (settings) {
        if (orderType === "delivery" && !settings.deliveryEnabled) {
            throw Object.assign(new Error("Delivery is currently unavailable"), { statusCode: 400 });
        }
        if (orderType === "dine-in" && !settings.dineInEnabled) {
            throw Object.assign(new Error("Dine-in is currently unavailable"), { statusCode: 400 });
        }
        if (!settings.isOpen) {
            throw Object.assign(new Error("Restaurant is currently closed"), { statusCode: 400 });
        }
    }

    if (!orderType || !["dine-in", "delivery"].includes(orderType)) {
        throw Object.assign(new Error("orderType must be 'dine-in' or 'delivery'"), { statusCode: 400 });
    }

    // â”€â”€ Address for delivery â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    let deliveryAddress = undefined;
    if (orderType === "delivery") {
        if (!addressId) throw Object.assign(new Error("addressId is required for delivery orders"), { statusCode: 400 });

        const userDoc = await User.findById(userId).select("addresses");
        const addr    = userDoc.addresses.id(addressId);
        if (!addr) throw Object.assign(new Error("Address not found."), { statusCode: 404 });

        deliveryAddress = {
            label: addr.label, address: addr.address,
            city:  addr.city,  state:   addr.state, pincode: addr.pincode,
        };
    }

    // â”€â”€ Cart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const cart = await Cart.findOne({ user: userId }).populate("items.food");
    if (!cart || cart.items.length === 0) {
        throw Object.assign(new Error("Cart is empty"), { statusCode: 400 });
    }

    const orderItems = cart.items.map((item) => ({
        food:           item.food._id,
        name:           item.food.name,
        price:          item.food.price,
        quantity:       item.quantity,
        selectedAddOns: item.selectedAddOns || [],
    }));

    const rawTotal = orderItems.reduce((sum, item) => {
        const addOnTotal = (item.selectedAddOns || []).reduce((a, ao) => a + ao.price, 0);
        return sum + (item.price + addOnTotal) * item.quantity;
    }, 0);

    // â”€â”€ Coupon â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    let discountAmount = 0, couponCodeSaved = null, finalTotal = rawTotal;
    if (couponCode) {
        const result = await applyCouponLogic(couponCode, rawTotal);
        if (!result.valid) throw Object.assign(new Error(result.message), { statusCode: 400 });
        discountAmount  = result.discountAmount;
        finalTotal      = result.finalAmount;
        couponCodeSaved = result.coupon.code;
    }

    // â”€â”€ Loyalty points redemption â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const user = await User.findById(userId);
    if (couponCode && user.usedCoupons.includes(couponCode.toUpperCase())) {
        throw Object.assign(new Error("You have already used this coupon"), { statusCode: 400 });
    }

    let pointsRedeemed = 0;
    if (pointsToRedeem && pointsToRedeem > 0) {
        const maxRedeemable = Math.min(pointsToRedeem, user.loyaltyPoints, Math.floor(finalTotal * 0.30));
        pointsRedeemed = maxRedeemable;
        finalTotal     = finalTotal - pointsRedeemed;

        user.loyaltyPoints -= pointsRedeemed;

        await LoyaltyTransaction.create({
            user:         user._id,
            order:        null,
            type:         "redeemed",
            points:       pointsRedeemed,
            balanceAfter: user.loyaltyPoints,
            description:  "Points redeemed at checkout",
        });

        await user.save({ validateModifiedOnly: true });
    }

    // â”€â”€ Create order â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const orderData = {
        user:            userId,
        items:           orderItems,
        totalAmount:     finalTotal,
        orderType,
        deliveryAddress,
        couponCode:      couponCodeSaved,
        discountAmount,
        pointsRedeemed,
    };

    // If online payment, store all three Razorpay fields plus timestamp
    if (paymentDetails) {
        orderData.paymentMethod     = "online";
        orderData.paymentStatus     = "paid";
        orderData.razorpayOrderId   = paymentDetails.razorpay_order_id;
        orderData.razorpayPaymentId = paymentDetails.razorpay_payment_id;
        orderData.razorpaySignature = paymentDetails.razorpay_signature;
        orderData.paidAt            = new Date();
    } else {
        orderData.paymentMethod = "cod";
        orderData.paymentStatus = "pending";
    }

    const order = await Order.create(orderData);

    if (couponCodeSaved) {
        user.usedCoupons.push(couponCodeSaved.toUpperCase());
        await user.save({ validateModifiedOnly: true });
    }

    if (pointsRedeemed > 0) {
        await LoyaltyTransaction.findOneAndUpdate(
            { user: user._id, type: "redeemed", order: null },
            { order: order._id },
            { sort: { createdAt: -1 } }
        );
    }

    // â”€â”€ Clear cart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    cart.items = [];
    await cart.save();

    // â”€â”€ Notify customer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    try {
        await notifyOrderStatus(user, order, "Placed");
    } catch (err) {
        console.error("Notification failed:", err.message);
    }

    emitOrderPlaced(order);

    return order;
};

// â”€â”€â”€ POST /api/orders â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Cash on Delivery â€” UNCHANGED from original
const placeOrder = async (req, res) => {
    try {
        const { orderType, addressId, couponCode, pointsToRedeem } = req.body;

        const order = await buildAndCreateOrder(req.user._id, {
            orderType, addressId, couponCode, pointsToRedeem,
        });

        res.status(201).json(order);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// â”€â”€â”€ POST /api/orders/razorpay/create â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Step 1 of online payment: Create a Razorpay order and return it to the frontend.
// Does NOT create a MongoDB Order yet. Cart is NOT cleared yet.
// Frontend uses razorpay_order_id to open Razorpay Checkout.
const createRazorpayOrder = async (req, res) => {
    if (!razorpay) return res.status(503).json({ message: "Online payments are not configured" });
    try {
        const { orderType, addressId, couponCode, pointsToRedeem } = req.body;

        // Validate restaurant is open before creating a Razorpay order
        const settings = await RestaurantSettings.findOne();
        if (settings) {
            if (!settings.isOpen) {
                return res.status(400).json({ message: "Restaurant is currently closed" });
            }
            if (orderType === "delivery" && !settings.deliveryEnabled) {
                return res.status(400).json({ message: "Delivery is currently unavailable" });
            }
            if (orderType === "dine-in" && !settings.dineInEnabled) {
                return res.status(400).json({ message: "Dine-in is currently unavailable" });
            }
        }

        if (!orderType || !["dine-in", "delivery"].includes(orderType)) {
            return res.status(400).json({ message: "orderType must be 'dine-in' or 'delivery'" });
        }

        // Calculate the amount to charge (same logic as order creation)
        const cart = await Cart.findOne({ user: req.user._id }).populate("items.food");
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        const rawTotal = cart.items.reduce((sum, item) => {
            const addOnTotal = (item.selectedAddOns || []).reduce((a, ao) => a + ao.price, 0);
            return sum + (item.food.price + addOnTotal) * item.quantity;
        }, 0);

        let finalTotal = rawTotal;

        // Apply coupon discount to get correct amount
        if (couponCode) {
            const result = await applyCouponLogic(couponCode, rawTotal);
            if (!result.valid) return res.status(400).json({ message: result.message });
            finalTotal = result.finalAmount;
        }

        // Apply loyalty points discount
        if (pointsToRedeem && pointsToRedeem > 0) {
            const user          = await User.findById(req.user._id);
            const maxRedeemable = Math.min(pointsToRedeem, user.loyaltyPoints, Math.floor(finalTotal * 0.30));
            finalTotal          = finalTotal - maxRedeemable;
        }

        // Razorpay amount is in paise (â‚¹1 = 100 paise)
        const amountInPaise = Math.round(finalTotal * 100);

        const razorpayOrder = await razorpay.orders.create({
            amount:   amountInPaise,
            currency: "INR",
            receipt:  `receipt_${Date.now()}`,
            notes: {
                userId:         String(req.user._id),
                orderType,
                couponCode:     couponCode || "",
                pointsToRedeem: String(pointsToRedeem || 0),
            },
        });

        res.status(200).json({
            razorpay_order_id: razorpayOrder.id,
            amount:            razorpayOrder.amount,
            currency:          razorpayOrder.currency,
            key_id:            process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error("Razorpay order creation error:", error);
        res.status(500).json({ message: error.message });
    }
};

// â”€â”€â”€ POST /api/orders/razorpay/verify â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Step 2 of online payment: Verify Razorpay HMAC signature.
// If valid â†’ create MongoDB Order with all existing logic.
// If invalid â†’ reject with 400. Fake payment success requests are rejected here.
const verifyAndPlaceOrder = async (req, res) => {
    if (!razorpay) return res.status(503).json({ message: "Online payments are not configured" });
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            // Order details (same as placeOrder body)
            orderType,
            addressId,
            couponCode,
            pointsToRedeem,
        } = req.body;

        // â”€â”€ 1. Validate required payment fields â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: "Missing Razorpay payment fields" });
        }

        // â”€â”€ 2. Verify HMAC signature â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        let isValid = false;
        try {
            isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        } catch (sigErr) {
            // timingSafeEqual throws if buffers have different length (tampered signature)
            isValid = false;
        }

        if (!isValid) {
            console.warn(`Payment verification failed for user ${req.user._id} â€” possible fake payment attempt`);
            return res.status(400).json({ message: "Payment verification failed. Invalid signature." });
        }

        // â”€â”€ 3. Signature is valid â€” now create the MongoDB order â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const order = await buildAndCreateOrder(
            req.user._id,
            { orderType, addressId, couponCode, pointsToRedeem },
            { razorpay_order_id, razorpay_payment_id, razorpay_signature }
        );

        res.status(201).json(order);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// â”€â”€â”€ GET /api/orders/my-orders (UNCHANGED) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// â”€â”€â”€ GET /api/orders (UNCHANGED) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate("user", "name email loyaltyPoints").sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// â”€â”€â”€ PUT /api/orders/:id/status (UNCHANGED) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const validStatuses = ["Pending", "Preparing", "Out For Delivery", "Delivered", "Cancelled"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        const previousStatus = order.status;
        order.status         = status;
        await order.save();

        const customer = await User.findById(order.user);

        if (customer) {
            await notifyOrderStatus(customer, order, status);
        }

        if (status === "Delivered" && previousStatus !== "Delivered" && customer) {
            const pointsToAward = Math.floor(order.totalAmount / 10);

            if (pointsToAward > 0) {
                customer.loyaltyPoints += pointsToAward;
                await customer.save({ validateModifiedOnly: true });

                await LoyaltyTransaction.create({
                    user:         customer._id,
                    order:        order._id,
                    type:         "earned",
                    points:       pointsToAward,
                    balanceAfter: customer.loyaltyPoints,
                    description:  `Points earned for order #${String(order._id).slice(-6).toUpperCase()}`,
                });

                order.pointsEarned = pointsToAward;
                await order.save();
            }
        }

        emitOrdersUpdated(order);
        emitOrderStatusUpdated(order);

        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// â”€â”€â”€ POST /api/orders/:id/cancel (UNCHANGED) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorised to cancel this order" });
        }

        if (order.status !== "Pending") {
            return res.status(400).json({
                message: `Order cannot be cancelled â€” current status is '${order.status}'`,
            });
        }

        const ONE_MINUTE_MS = 60 * 1000;
        const elapsed       = Date.now() - new Date(order.createdAt).getTime();
        if (elapsed > ONE_MINUTE_MS) {
            return res.status(400).json({
                message: "Cancellation window has passed. Orders can only be cancelled within 1 minute of placing.",
            });
        }

        order.status      = "Cancelled";
        order.cancelledAt = new Date();
        await order.save();

        if (order.pointsRedeemed > 0) {
            const customer = await User.findById(order.user);
            customer.loyaltyPoints += order.pointsRedeemed;
            await customer.save({ validateModifiedOnly: true });

            await LoyaltyTransaction.create({
                user:         customer._id,
                order:        order._id,
                type:         "earned",
                points:       order.pointsRedeemed,
                balanceAfter: customer.loyaltyPoints,
                description:  "Points refunded due to order cancellation",
            });

            await notifyOrderStatus(customer, order, "Cancelled");
        } else {
            const customer = await User.findById(order.user);
            if (customer) await notifyOrderStatus(customer, order, "Cancelled");
        }

        emitOrdersUpdated(order);
        emitOrderStatusUpdated(order);

        res.status(200).json({ message: "Order cancelled successfully", order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    placeOrder,
    createRazorpayOrder,
    verifyAndPlaceOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
};

