// routes/orderRoutes.js
// Changes from previous version:
//   + POST /razorpay/create  — Step 1: create Razorpay order, get id+amount
//   + POST /razorpay/verify  — Step 2: verify signature + place MongoDB order
// Both new routes require auth + customerOnly + restaurantOpen middleware.
// ⚠️ Razorpay routes are placed BEFORE /:id routes to avoid param conflicts.

const express        = require("express");
const protect        = require("../middleware/authMiddleware");
const restaurantOpen = require("../middleware/restaurantOpen");
const { ownerOnly, customerOnly } = require("../middleware/roleMiddleware");

const {
    placeOrder,
    createRazorpayOrder,
    verifyAndPlaceOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
} = require("../controllers/orderController");

const router = express.Router();

// ── Online Payment (Razorpay) ─────────────────────────────────────────────────
// These must come BEFORE /:id routes
router.post("/razorpay/create", protect, customerOnly, restaurantOpen, createRazorpayOrder);
router.post("/razorpay/verify", protect, customerOnly, verifyAndPlaceOrder);

// ── Existing routes (UNCHANGED) ───────────────────────────────────────────────
router.post("/",           protect, customerOnly, restaurantOpen, placeOrder);
router.get( "/my-orders",  protect, customerOnly, getMyOrders);
router.get( "/",           protect, ownerOnly,    getAllOrders);
router.put( "/:id/status", protect, ownerOnly,    updateOrderStatus);
router.post("/:id/cancel", protect, customerOnly, cancelOrder);

module.exports = router;
