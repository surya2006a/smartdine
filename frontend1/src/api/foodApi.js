import api from "./axiosInstance";

// GET /foods response: { foods, currentPage, totalPages, totalItems }
// Food object: { _id, name, description, price, category, foodType, addOns[{name,price}],
//               image, imagePublicId, isAvailable, createdAt, updatedAt }

export const foodApi = {
  getAll: (params) =>
    api.get("/foods", { params }),
  // params: { page?, limit?, search?, category?, foodType? }
  // Public — no auth required

  getById: (id) =>
    api.get(`/foods/${id}`),
  // Public — no auth required

  create: (formData) =>
    api.post("/foods", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // ownerOnly — multipart/form-data
  // fields: name, description, price, category, foodType, addOns (JSON string), image (file), isAvailable

  update: (id, formData) =>
    api.put(`/foods/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // ownerOnly — multipart/form-data, same fields as create (all optional)

  delete: (id) =>
    api.delete(`/foods/${id}`),
  // ownerOnly → { message }
};
