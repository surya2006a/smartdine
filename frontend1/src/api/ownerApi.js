import api from "./axiosInstance";

// Analytics response:
// {
//   period: { startDate, endDate },
//   totalOrders, totalRevenue, totalCustomers,
//   statusBreakdown: { Pending, Preparing, "Out For Delivery", Delivered, Cancelled },
//   topSellingFoods: [{ _id, name, totalQuantity, totalRevenue }]
// }

// getAllUsers response: User[] with extra fields { totalOrders, totalSpend }
// getUserById: { ...user, totalOrders, totalSpend, orders: Order[] }

export const ownerApi = {
  getAnalytics: (startDate, endDate) =>
    api.get("/analytics", { params: { startDate, endDate } }),
  // ownerOnly — both params required (YYYY-MM-DD)

  getAllUsers: () =>
    api.get("/users"),
  // ownerOnly → User[] with totalOrders and totalSpend appended

  getUserById: (id) =>
    api.get(`/users/${id}`),
  // ownerOnly → user + totalOrders + totalSpend + orders[]
};
