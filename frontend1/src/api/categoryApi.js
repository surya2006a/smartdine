import api from "./axiosInstance";

export const categoryApi = {
  // Customer/public
  // Returns active categories that contain available foods
  getAll: () =>
    api.get("/categories"),

  // Owner
  // Returns all categories including inactive and empty categories
  getAllForOwner: () =>
    api.get("/categories/manage"),

  // Owner — multipart because category can have an image
  create: (formData) =>
    api.post("/categories", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Owner — update name, image, isActive, sortOrder
  update: (id, formData) =>
    api.put(`/categories/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Owner
  delete: (id) =>
    api.delete(`/categories/${id}`),
};