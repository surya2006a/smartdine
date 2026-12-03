import api from "./axiosInstance";

// GET /settings is PUBLIC (no auth required)
// Response: { restaurantName, isOpen, closureReason, deliveryEnabled, dineInEnabled,
//             defaultPrepTime, defaultDeliveryTime, deliveryRadius }
// isOpen already accounts for closures (backend computes it)

export const settingsApi = {
  getSettings: () =>
    api.get("/settings"),
  // Public → restaurant status for homepage banner

  updateSettings: (data) =>
    api.put("/settings", data),
  // ownerOnly
  // body: { restaurantName?, isOpen?, deliveryEnabled?, dineInEnabled?,
  //         defaultPrepTime?, defaultDeliveryTime?, deliveryRadius? }

  addClosure: (data) =>
    api.post("/settings/closures", data),
  // ownerOnly
  // body: { startDate, endDate, reason? }
  // → updated closures array

  deleteClosure: (closureId) =>
    api.delete(`/settings/closures/${closureId}`),
  // ownerOnly → updated closures array
};
