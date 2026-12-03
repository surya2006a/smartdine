export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style:    "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
};

// Shorthand: ₹120
export const formatPrice = (amount) => `₹${Number(amount ?? 0).toFixed(0)}`;
