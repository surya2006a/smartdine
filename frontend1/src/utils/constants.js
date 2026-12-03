// ── Order statuses — match backend enum EXACTLY (capital, spaces) ─────────────
export const ORDER_STATUSES = {
  PENDING:          "Pending",
  PREPARING:        "Preparing",
  OUT_FOR_DELIVERY: "Out For Delivery",
  DELIVERED:        "Delivered",
  CANCELLED:        "Cancelled",
};

export const ORDER_STATUS_LIST = [
  "Pending",
  "Preparing",
  "Out For Delivery",
  "Delivered",
  "Cancelled",
];

// ── Notification types — match backend enum exactly ────────────────────────────
export const NOTIFICATION_TYPES = {
  PLACED:           "Placed",
  PREPARING:        "Preparing",
  OUT_FOR_DELIVERY: "Out For Delivery",
  DELIVERED:        "Delivered",
  CANCELLED:        "Cancelled",
};

// ── Food types — match backend enum exactly ────────────────────────────────────
export const FOOD_TYPES = ["Veg", "Non-Veg", "Egg"];

// ── Order types — match backend enum exactly ───────────────────────────────────
export const ORDER_TYPES = {
  DELIVERY: "delivery",
  DINE_IN:  "dine-in",
};

// ── Limits ─────────────────────────────────────────────────────────────────────
export const MAX_ADDRESSES = 3;

// Cancel only works in Pending status AND within 1 minute — match backend exactly
export const CANCEL_WINDOW_MS = 60 * 1_000;

// ── Loyalty rules — match backend logic exactly ────────────────────────────────
// 1 pt earned per ₹10 spent (Math.floor(totalAmount / 10))
// 1 pt = ₹1 at redemption
// max redeemable = Math.min(pointsToRedeem, userPoints, Math.floor(total * 0.30))
export const LOYALTY = {
  EARN_RATE:            10,    // ₹10 per point earned
  REDEEM_RATE:           1,    // 1 pt = ₹1
  MAX_REDEEM_PERCENT:    0.30, // 30% of order total cap
};

// ── Badge colour classes (Tailwind) ───────────────────────────────────────────
export const STATUS_COLORS = {
  "Pending":          "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Preparing":        "bg-blue-100   text-blue-800   border-blue-200",
  "Out For Delivery": "bg-orange-100 text-orange-800 border-orange-200",
  "Delivered":        "bg-green-100  text-green-800  border-green-200",
  "Cancelled":        "bg-red-100    text-red-800    border-red-200",
};

export const FOOD_TYPE_COLORS = {
  "Veg":     "text-green-600  border-green-600",
  "Non-Veg": "text-red-600    border-red-600",
  "Egg":     "text-yellow-600 border-yellow-600",
};

// ── Polling ────────────────────────────────────────────────────────────────────
export const NOTIFICATION_POLL_MS = 30_000;
