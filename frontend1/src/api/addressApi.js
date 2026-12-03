import api from "./axiosInstance";

// Address object: { _id, label, address, city, state, pincode }
// All endpoints return the FULL addresses array (not just the changed item)
// Max 3 addresses enforced by backend

export const addressApi = {
  getAll: () =>
    api.get("/addresses"),
  // → Address[]

  add: (data) =>
    api.post("/addresses", data),
  // { label, address, city, state, pincode } → Address[] (updated full array)

  update: (addressId, data) =>
    api.put(`/addresses/${addressId}`, data),
  // partial update: { label?, address?, city?, state?, pincode? } → Address[]

  delete: (addressId) =>
    api.delete(`/addresses/${addressId}`),
  // → Address[] (updated full array)
};
