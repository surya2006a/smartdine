import api from "./axiosInstance";

// Cart response shape (all endpoints return the populated cart doc):
// {
//   _id, user,
//   items: [{
//     _id,          ← subdocument id
//     food: {       ← populated Food document
//       _id, name, description, price, category, foodType, addOns, image, isAvailable
//     },
//     quantity,
//     selectedAddOns: [{ name, price }]
//   }],
//   createdAt, updatedAt
// }
//
// Empty cart (no document found): { items: [] }
//
// update and remove use the cart subdocument _id (item._id)

export const cartApi = {
  getCart: () =>
    api.get("/cart"),

  addItem: (data) =>
    api.post("/cart", data),
  // { foodId, quantity, selectedAddOns?: [{ name, price }] }

  updateItem: (itemId, quantity) =>
    api.put(`/cart/items/${itemId}`, { quantity }),
  // /items/:itemId — sets quantity for one cart variant (must be >= 1)

  removeItem: (itemId) =>
    api.delete(`/cart/items/${itemId}`),
  // /items/:itemId — removes one cart variant only
};
