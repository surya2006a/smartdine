import api from "./axiosInstance";

// Response shapes:
//   register:       { message }
//   verifyEmail:    { message }
//   resendOtp:      { message }
//   login:          { _id, name, email, phone, role, profilePicture, loyaltyPoints, accessToken }
//   logout:         { message }
//   forgotPassword: { message }
//   resetPassword:  { message }
//   refreshToken:   { _id, name, email, phone, role, profilePicture, loyaltyPoints, accessToken }
//   getProfile:     full User document (minus password/refreshTokens/resetPasswordToken/resetPasswordExpire)
//   updateProfile:  { _id, name, email, phone, profilePicture, loyaltyPoints, role }

export const authApi = {
  register: (data) =>
    api.post("/auth/register", data),
  // { name, email, password, phone }  → { message }

  verifyEmail: (data) =>
    api.post("/auth/verify-email", data),
  // { email, otp }  → { message }

  resendOtp: (data) =>
    api.post("/auth/resend-otp", data),
  // { email }  → { message }

  login: (data) =>
    api.post("/auth/login", data),
  // { email, password }  → { ...user, accessToken }

  logout: () =>
    api.post("/auth/logout"),
  // protected  → { message }

  forgotPassword: (email) =>
    api.post("/auth/forgot-password", { email }),
  // { email }  → { message }

  resetPassword: (token, data) =>
    api.post(`/auth/reset-password/${token}`, data),
  // { password }  → { message }

  getProfile: () =>
    api.get("/auth/profile"),
  // protected  → full User doc

  updateProfile: (data) =>
    api.put("/auth/profile", data),
  // protected JSON: { name?, phone? }  → { _id, name, email, phone, profilePicture, loyaltyPoints, role }

  uploadAvatar: (formData) =>
    api.put("/auth/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // protected multipart: FormData with field "profilePicture"
  // Same PUT /auth/profile endpoint — backend checks req.file
};
