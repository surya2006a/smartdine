import api from "./axiosInstance";

// Coupon object: { _id, code, discountType: "flat"|"percent", discountValue,
//                  minOrderAmount, expiresAt, isActive, createdAt, updatedAt }
// getAvailable only returns: code, discountType, discountValue, minOrderAmount, expiresAt

export const couponApi = {
  // ── Customer ────────────────────────────────────────────────────────────────
  getAvailable: () =>
    api.get("/coupons/available"),
  // customerOnly → active, non-expired coupons (subset of fields)

  validate: (code, orderTotal) =>
    api.post("/coupons/validate", { code, orderTotal }),
  // customerOnly + rate-limited
  // body: { code, orderTotal }
  // → { discountAmount, finalAmount }  on success
  // → 400 with message on: not found | inactive | expired | below minimum

  // ── Owner ───────────────────────────────────────────────────────────────────
  getAll: () =>
    api.get("/coupons"),
  // ownerOnly → all coupons sorted createdAt desc

  create: (data) =>
    api.post("/coupons", data),
  // ownerOnly { code, discountType, discountValue, minOrderAmount?, expiresAt }

  update: (id, data) =>
    api.put(`/coupons/${id}`, data),
  // ownerOnly — partial update any field

  delete: (id) =>
    api.delete(`/coupons/${id}`),
  // ownerOnly → { message }
};
