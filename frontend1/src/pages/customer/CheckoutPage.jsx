import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { orderApi } from "../../api/orderApi";
import { addressApi } from "../../api/addressApi";
import { settingsApi } from "../../api/settingsApi";
import { useCart } from "../../hooks/index";
import { useAuth } from "../../hooks/index";
import { formatPrice } from "../../utils/formatCurrency";
import { calcMaxRedeemable, pointsToRupees } from "../../utils/loyalty";
import { ORDER_TYPES } from "../../utils/constants";

// Payment method constants
const PAYMENT_METHODS = {
  COD:    "cod",
  ONLINE: "online",
};

const CheckoutPage = () => {
  const navigate              = useNavigate();
  const { user, deductLoyaltyPoints } = useAuth();
  const {
    cartItems, subtotal, appliedCoupon, orderType,
    total, clearCartLocally,
  } = useCart();

  const [addresses, setAddresses]         = useState([]);
  const [selectedAddr, setSelectedAddr]   = useState(null);
  const [settings, setSettings]           = useState(null);
  const [redeemPoints, setRedeemPoints]   = useState(0);
  const [placing, setPlacing]             = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS.COD);

  useEffect(() => {
    if (cartItems.length === 0) { navigate("/cart"); return; }

    const load = async () => {
      const [addrRes, settRes] = await Promise.all([
        addressApi.getAll(),
        settingsApi.getSettings(),
      ]);
      setAddresses(addrRes.data);
      setSettings(settRes.data);
      if (addrRes.data.length > 0) setSelectedAddr(addrRes.data[0]._id);
    };
    load();
  }, []);

  // Loyalty calc — matches backend: Math.min(pointsToRedeem, userPoints, Math.floor(total*0.30))
  const couponDiscount   = appliedCoupon?.discountAmount ?? 0;
  const afterCoupon      = subtotal - couponDiscount;
  const maxRedeemable    = calcMaxRedeemable(afterCoupon, user?.loyaltyPoints ?? 0);
  const loyaltyDiscount  = Math.min(redeemPoints, maxRedeemable);
  const finalTotal       = Math.max(0, afterCoupon - loyaltyDiscount);

  // Shared order payload — same fields for both COD and online payment
  const buildOrderPayload = () => ({
    orderType,
    ...(orderType === ORDER_TYPES.DELIVERY && { addressId: selectedAddr }),
    ...(appliedCoupon && { couponCode: appliedCoupon.code }),
    ...(loyaltyDiscount > 0 && { pointsToRedeem: loyaltyDiscount }),
  });

  // Shared post-order success logic — runs after both COD and online payment
  const handleOrderSuccess = (order) => {
    if (loyaltyDiscount > 0) deductLoyaltyPoints(loyaltyDiscount);
    clearCartLocally();
    toast.success("Order placed!");
    navigate("/order-success", { state: { order } });
  };

  // ── Validation — runs before either payment path ───────────────────────────
  const validate = () => {
    if (!settings?.isOpen) {
      toast.error(settings?.closureReason ?? "Restaurant is currently closed");
      return false;
    }
    if (orderType === ORDER_TYPES.DELIVERY && !selectedAddr) {
      toast.error("Please select a delivery address");
      return false;
    }
    return true;
  };

  // ── Cash on Delivery — unchanged from original ─────────────────────────────
  const handleCOD = async () => {
    if (!validate()) return;
    setPlacing(true);
    try {
      const { data: order } = await orderApi.placeOrder(buildOrderPayload());
      handleOrderSuccess(order);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  // ── Online Payment — Razorpay flow ─────────────────────────────────────────
  const handleOnlinePayment = async () => {
    if (!validate()) return;
    setPlacing(true);

    try {
      // Step 1: Create Razorpay order on backend (no MongoDB order yet)
      const { data: rzpData } = await orderApi.createRazorpayOrder(buildOrderPayload());

      // Step 2: Open Razorpay Checkout popup
      const options = {
        key:      rzpData.key_id,
        amount:   rzpData.amount,
        currency: rzpData.currency,
        name:     "F3 Food",
        description: `Order — ${formatPrice(finalTotal)}`,
        order_id: rzpData.razorpay_order_id,

        // Step 3: Payment successful — verify on backend and create MongoDB order
        handler: async (response) => {
          try {
            const { data: order } = await orderApi.verifyPayment({
              // Razorpay payment proof
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              // Order details — backend needs these to build the order
              ...buildOrderPayload(),
            });
            handleOrderSuccess(order);
          } catch (err) {
            toast.error(err.response?.data?.message ?? "Payment verification failed. Please contact support.");
          } finally {
            setPlacing(false);
          }
        },

        prefill: {
          name:  user?.name  ?? "",
          email: user?.email ?? "",
        },

        theme: { color: "#f97316" }, // orange-500 — matches existing UI

        // User closed the popup without paying
        modal: {
          ondismiss: () => {
            toast.error("Payment cancelled");
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);

      // Payment failed inside the Razorpay popup (e.g. wrong card, bank declined)
      rzp.on("payment.failed", (response) => {
        toast.error(
          response.error?.description ?? "Payment failed. Please try again."
        );
        setPlacing(false);
      });

      rzp.open();

    } catch (err) {
      // createRazorpayOrder failed (restaurant closed, cart empty, etc.)
      toast.error(err.response?.data?.message ?? "Could not initiate payment. Please try again.");
      setPlacing(false);
    }
  };

  // ── Main place order handler — routes to correct payment path ──────────────
  const handlePlaceOrder = () => {
    if (paymentMethod === PAYMENT_METHODS.ONLINE) {
      handleOnlinePayment();
    } else {
      handleCOD();
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      {/* Restaurant closed warning */}
      {settings && !settings.isOpen && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700 text-sm">
          ⚠️ Restaurant is currently closed. {settings.closureReason && `(${settings.closureReason})`}
        </div>
      )}

      {/* Delivery address selector */}
      {orderType === ORDER_TYPES.DELIVERY && (
        <div className="mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">Delivery address</h2>
          {addresses.length === 0 ? (
            <p className="text-sm text-gray-500">
              No addresses saved.{" "}
              <button onClick={() => navigate("/addresses")} className="text-orange-500 underline">
                Add one
              </button>
            </p>
          ) : (
            <div className="space-y-2">
              {addresses.map((addr) => (
                <label key={addr._id} className="flex items-start gap-3 p-3 border rounded-xl cursor-pointer has-[:checked]:border-orange-400 has-[:checked]:bg-orange-50">
                  <input
                    type="radio"
                    name="address"
                    value={addr._id}
                    checked={selectedAddr === addr._id}
                    onChange={() => setSelectedAddr(addr._id)}
                    className="mt-1 accent-orange-500"
                  />
                  <div>
                    <p className="font-medium text-sm">{addr.label}</p>
                    <p className="text-xs text-gray-500">{addr.address}, {addr.city}, {addr.state} — {addr.pincode}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Loyalty points */}
      {user?.loyaltyPoints > 0 && (
        <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-800">
              Use loyalty points ({user.loyaltyPoints} available)
            </span>
            <span className="text-sm text-purple-600">
              Max: {maxRedeemable} pts = {formatPrice(maxRedeemable)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={maxRedeemable}
            value={redeemPoints}
            onChange={(e) => setRedeemPoints(Number(e.target.value))}
            className="w-full accent-purple-500"
          />
          <p className="text-xs text-purple-700 mt-1">
            Redeeming <strong>{redeemPoints} pts</strong> = −{formatPrice(loyaltyDiscount)} off
          </p>
        </div>
      )}

      {/* Order summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 text-sm mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">Order summary</h2>
        {cartItems.map((item, i) => (
          <div key={i} className="flex justify-between text-gray-600">
            <span>{item.food.name} x{item.quantity}</span>
            <span>{formatPrice(item.food.price * item.quantity)}</span>
          </div>
        ))}
        <div className="border-t pt-2 space-y-1">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Coupon ({appliedCoupon.code})</span>
              <span>−{formatPrice(couponDiscount)}</span>
            </div>
          )}
          {loyaltyDiscount > 0 && (
            <div className="flex justify-between text-purple-600">
              <span>Loyalty points</span>
              <span>−{formatPrice(loyaltyDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
            <span>Total</span><span>{formatPrice(finalTotal)}</span>
          </div>
        </div>
      </div>

      {/* Payment method selector (NEW) */}
      <div className="mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">Payment method</h2>
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer has-[:checked]:border-orange-400 has-[:checked]:bg-orange-50">
            <input
              type="radio"
              name="paymentMethod"
              value={PAYMENT_METHODS.COD}
              checked={paymentMethod === PAYMENT_METHODS.COD}
              onChange={() => setPaymentMethod(PAYMENT_METHODS.COD)}
              className="accent-orange-500"
            />
            <div>
              <p className="font-medium text-sm">Cash on Delivery</p>
              <p className="text-xs text-gray-500">Pay when your order arrives</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer has-[:checked]:border-orange-400 has-[:checked]:bg-orange-50">
            <input
              type="radio"
              name="paymentMethod"
              value={PAYMENT_METHODS.ONLINE}
              checked={paymentMethod === PAYMENT_METHODS.ONLINE}
              onChange={() => setPaymentMethod(PAYMENT_METHODS.ONLINE)}
              className="accent-orange-500"
            />
            <div>
              <p className="font-medium text-sm">Pay Online</p>
              <p className="text-xs text-gray-500">UPI, cards, net banking via Razorpay</p>
            </div>
          </label>
        </div>
      </div>

      <button
        onClick={handlePlaceOrder}
        disabled={placing || !settings?.isOpen}
        className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
      >
        {placing
          ? paymentMethod === PAYMENT_METHODS.ONLINE ? "Opening payment…" : "Placing order…"
          : `${paymentMethod === PAYMENT_METHODS.ONLINE ? "Pay" : "Place order"} — ${formatPrice(finalTotal)}`
        }
      </button>
    </div>
  );
};

export default CheckoutPage;
