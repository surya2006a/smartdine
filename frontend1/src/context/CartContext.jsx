import { createContext, useState, useEffect, useCallback, useContext } from "react";
import { cartApi } from "../api/cartApi";
import { AuthContext } from "./AuthContext";


export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);

  // Cart items shape from backend (populated):
  // [{ _id, food: { _id, name, price, image, category, foodType, addOns }, quantity, selectedAddOns }]
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setLoading]   = useState(false);

  // Applied coupon state
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  // { code, discountAmount, finalAmount }

  // Loyalty redemption state
  const [redeemPoints, setRedeemPoints]     = useState(0);

  // Order type selection
  const [orderType, setOrderType] = useState("delivery");

  // ── Fetch cart from backend ────────────────────────────────────────────────
  // Response: { items: [] } if no cart, or full cart doc with populated food
  const fetchCart = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await cartApi.getCart();
      setCartItems(data.items || []);
    } catch {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Hydrate on login
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCartItems([]);
      setAppliedCoupon(null);
      setRedeemPoints(0);
    }
  }, [user, fetchCart]);

  // ── Cart operations (all return the updated populated cart) ───────────────
  const addToCart = async (foodId, quantity = 1, selectedAddOns = []) => {
    const { data } = await cartApi.addItem({ foodId, quantity, selectedAddOns });
    setCartItems(data.items || []);
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await cartApi.updateItem(itemId, quantity);
    setCartItems(data.items || []);
  };

  const removeFromCart = async (itemId) => {
    const { data } = await cartApi.removeItem(itemId);
    setCartItems(data.items || []);
  };

  const clearCartLocally = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    setRedeemPoints(0);
  };

  // ── Coupon helpers ─────────────────────────────────────────────────────────
  const applyCoupon = (couponResult, code) => {
    setAppliedCoupon({ code, ...couponResult });
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // ── Computed totals ────────────────────────────────────────────────────────
  const subtotal = cartItems.reduce((sum, item) => {
    const addOnTotal = (item.selectedAddOns || []).reduce((a, ao) => a + ao.price, 0);
    return sum + (item.food.price + addOnTotal) * item.quantity;
  }, 0);

  const couponDiscount  = appliedCoupon?.discountAmount ?? 0;
  const loyaltyDiscount = redeemPoints; // 1 pt = ₹1
  const total           = Math.max(0, subtotal - couponDiscount - loyaltyDiscount);

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isLoading,
        itemCount,
        subtotal,
        couponDiscount,
        loyaltyDiscount,
        total,
        appliedCoupon,
        redeemPoints,
        orderType,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCartLocally,
        applyCoupon,
        removeCoupon,
        setRedeemPoints,
        setOrderType,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
