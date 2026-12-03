import api from "./axiosInstance";

// Both routes are customerOnly
// There is NO /loyalty/redeem endpoint — redemption is done via placeOrder { pointsToRedeem }

// getBalance → { loyaltyPoints: number }
// getHistory → LoyaltyTransaction[] sorted createdAt desc, populated with order: { totalAmount, status, createdAt }
// LoyaltyTransaction: { _id, user, order, type: "earned"|"redeemed", points, balanceAfter, description, createdAt }

export const loyaltyApi = {
  getBalance: () =>
    api.get("/loyalty/balance"),

  getHistory: () =>
    api.get("/loyalty/history"),
};
