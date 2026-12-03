import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { couponApi } from "../../api/couponApi";
import { useCart } from "../../hooks/index";
import { useAuth } from "../../hooks/index";
import { formatPrice } from "../../utils/formatCurrency";
import { calcMaxRedeemable } from "../../utils/loyalty";
import { ORDER_TYPES } from "../../utils/constants";
import { settingsApi } from "../../api/settingsApi";

const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems, itemCount, subtotal, appliedCoupon,
    orderType, setOrderType,
    updateQuantity, removeFromCart,
    applyCoupon, removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode]       = useState("");
  const [validating, setValidating]       = useState(false);
  const [settings, setSettings]           = useState(null);

  const couponDiscount  = appliedCoupon?.discountAmount ?? 0;
  const afterCoupon     = subtotal - couponDiscount;
  const maxRedeemable   = calcMaxRedeemable(afterCoupon, user?.loyaltyPoints ?? 0);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    try {
      // POST /coupons/validate { code, orderTotal }
      const { data } = await couponApi.validate(couponCode.trim().toUpperCase(), subtotal);
      applyCoupon(data, couponCode.trim().toUpperCase());
      toast.success(`Coupon applied! You save ${formatPrice(data.discountAmount)}`);
      setCouponCode("");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Invalid coupon");
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
  const fetchSettings = async () => {
    try {
      const { data } = await settingsApi.getSettings();
      setSettings(data);
    } catch (error) {
      console.error(error);
    }
  };

  fetchSettings();
}, []);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-5xl mb-4">🛒</p>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
        <button
          onClick={() => navigate("/menu")}
          className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium"
        >
          Browse menu
        </button>
      </div>
    );
  }

  const displayTotal = Math.max(0, afterCoupon);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your cart ({itemCount} items)</h1>

      {/* Order type */}
<div className="flex gap-2 mb-6">
  {Object.values(ORDER_TYPES).map((type) => {
    const disabled =
      (type === ORDER_TYPES.DELIVERY && !settings?.deliveryEnabled) ||
      (type === ORDER_TYPES.DINE_IN && !settings?.dineInEnabled);

    return (
      <button
        key={type}
        disabled={disabled}
        onClick={() => {
          if (disabled) {
            toast.error(
              type === ORDER_TYPES.DELIVERY
                ? "Delivery is currently unavailable"
                : "Dine-in is currently unavailable"
            );
            return;
          }

          setOrderType(type);
        }}
        className={`flex-1 py-2 rounded-xl border font-medium text-sm transition ${
          disabled
            ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
            : orderType === type
            ? "bg-orange-500 text-white border-orange-500"
            : "bg-white text-gray-600 border-gray-200"
        }`}
      >
        {type === ORDER_TYPES.DELIVERY
          ? settings?.deliveryEnabled
            ? "🛵 Delivery"
            : "🛵 Delivery Unavailable"
          : settings?.dineInEnabled
          ? "🍽️ Dine-in"
          : "🍽️ Dine-in Unavailable"}
      </button>
    );
  })}
</div>

      {/* Cart items */}
      <div className="space-y-3 mb-6">
        {cartItems.map((item) => {
          const unitPrice =
            item.food.price +
            (item.selectedAddOns || []).reduce((sum, addOn) => sum + addOn.price, 0);

          return (
          <div key={item._id} className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3">
            {item.food.image && (
              <img src={item.food.image} alt={item.food.name} className="w-16 h-16 rounded-lg object-cover" />
            )}
            <div className="flex-1">
              <p className="font-medium text-gray-900 text-sm">{item.food.name}</p>
              {item.selectedAddOns?.length > 0 && (
                <p className="text-xs text-gray-500">+ {item.selectedAddOns.map((a) => a.name).join(", ")}</p>
              )}
              <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatPrice(unitPrice)}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (item.quantity === 1) removeFromCart(item._id);
                  else updateQuantity(item._id, item.quantity - 1);
                }}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 flex items-center justify-center"
              >
                −
              </button>
              <span className="w-5 text-center font-medium text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                className="w-7 h-7 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {/* Coupon input */}
      <div className="mb-6">
        {appliedCoupon ? (
          <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <span className="text-sm text-green-700 font-medium">
              ✅ {appliedCoupon.code} — −{formatPrice(couponDiscount)}
            </span>
            <button onClick={removeCoupon} className="text-xs text-red-500 hover:underline">Remove</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <button
              onClick={handleValidateCoupon}
              disabled={validating || !couponCode}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              {validating ? "Checking…" : "Apply"}
            </button>
          </div>
        )}
      </div>

      {/* Loyalty info */}
      {user?.loyaltyPoints > 0 && maxRedeemable > 0 && (
        <div className="mb-6 p-3 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-700">
          💜 You can redeem up to <strong>{maxRedeemable} pts</strong> (={formatPrice(maxRedeemable)} off) at checkout
        </div>
      )}

      {/* Summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm mb-6">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
        </div>
        {couponDiscount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Coupon discount</span><span>−{formatPrice(couponDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
          <span>Total</span><span>{formatPrice(displayTotal)}</span>
        </div>
      </div>

      <button
        onClick={() => navigate("/checkout")}
        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition"
      >
        Proceed to checkout — {formatPrice(displayTotal)}
      </button>
    </div>
  );
};

export default CartPage;
