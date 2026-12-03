import api from "./axiosInstance";

// Order object shape:
// {
//   _id, user,
//   items: [{ food, name, price, quantity, selectedAddOns: [{ name, price }] }],
//   totalAmount,
//   orderType: "dine-in" | "delivery",
//   deliveryAddress?: { label, address, city, state, pincode },
//   couponCode,
//   discountAmount,
//   pointsEarned,
//   pointsRedeemed,
//   paymentMethod:   "cod" | "online",
//   paymentStatus:   "pending" | "paid",
//   razorpayOrderId,
//   razorpayPaymentId,
//   razorpaySignature,
//   paidAt,
//   status: "Pending" | "Preparing" | "Out For Delivery" | "Delivered" | "Cancelled",
//   cancelledAt,
//   createdAt, updatedAt
// }
//
// ⚠️ KEY FACTS:
//   - getMyOrders is at /orders/my-orders (NOT /orders/my)
//   - cancelOrder is POST (NOT DELETE), only works if status === "Pending" AND within 1 minute
//   - cancelOrder response: { message, order }
//   - placeOrder body field is "pointsToRedeem" (not "loyaltyPoints")
//   - getAllOrders populates user as { name, email, loyaltyPoints }
//   - No GET /orders/:id endpoint — see note below

export const orderApi = {
  // ── Customer ────────────────────────────────────────────────────────────────
  placeOrder: (data) =>
    api.post("/orders", data),
  // customerOnly + restaurantOpen middleware
  // body: { orderType, addressId?, couponCode?, pointsToRedeem? }
  // Backend reads items from Cart collection — don't send items in body
  // Returns: full order object (201)

  getMyOrders: () =>
    api.get("/orders/my-orders"),
  // customerOnly → array of order objects, sorted createdAt desc
  // No pagination — returns all orders

  cancelOrder: (orderId) =>
    api.post(`/orders/${orderId}/cancel`),
  // customerOnly
  // Only works: status === "Pending" AND within 1 minute of createdAt
  // Returns: { message, order }
  // Refunds pointsRedeemed if any

  // ── Razorpay Online Payment (NEW) ────────────────────────────────────────────
  createRazorpayOrder: (data) =>
    api.post("/orders/razorpay/create", data),
  // customerOnly + restaurantOpen middleware
  // body: { orderType, addressId?, couponCode?, pointsToRedeem? }
  // Returns: { razorpay_order_id, amount, currency, key_id }
  // Does NOT create a MongoDB order yet — only creates a Razorpay order.

  verifyPayment: (data) =>
    api.post("/orders/razorpay/verify", data),
  // customerOnly
  // body: {
  //   razorpay_order_id, razorpay_payment_id, razorpay_signature,  ← from Razorpay handler
  //   orderType, addressId?, couponCode?, pointsToRedeem?           ← same as placeOrder
  // }
  // Backend verifies HMAC signature → creates MongoDB order → clears cart → sends email + notification
  // Returns: full order object (201) — same shape as placeOrder

  // ── Owner ───────────────────────────────────────────────────────────────────
  getAllOrders: (params) =>
    api.get("/orders", { params }),
  // ownerOnly → array populated with user: { name, email, loyaltyPoints }

  updateStatus: (orderId, status) =>
    api.put(`/orders/${orderId}/status`, { status }),
  // ownerOnly
  // status must be one of: "Pending"|"Preparing"|"Out For Delivery"|"Delivered"|"Cancelled"
  // Triggers notification + email on status change
  // Awards loyalty points (Math.floor(total/10)) when status → "Delivered"
};

// ⚠️ NOTE: There is no GET /orders/:id endpoint in the backend.
// For OrderDetailPage, use getMyOrders and find by id in the result array:
//   const order = orders.find(o => o._id === id)
// Or pass the order object via React Router state:
//   navigate(`/orders/${order._id}`, { state: { order } })
