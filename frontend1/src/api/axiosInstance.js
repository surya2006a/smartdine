import axios from "axios";
import { dispatchTokenRefreshed } from "../utils/tokenEvents";
console.log("API URL:", import.meta.env.VITE_API_BASE_URL);

const api = axios.create({
  
  baseURL:         import.meta.env.VITE_API_BASE_URL, // http://localhost:5001/api
  withCredentials: true,  // sends httpOnly refreshToken cookie automatically
  timeout:         10_000,
});

// ── Request: attach access token ──────────────────────────────────────────────
api.interceptors.request.use((config) => {
  console.log(import.meta.env.VITE_API_BASE_URL);
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response: handle 401 → refresh → retry ───────────────────────────────────
let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      // Queue concurrent 401s while a refresh is in progress
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing    = true;

      try {
        // POST /auth/refresh-token — cookie sent automatically (withCredentials)
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        // Response shape from sendTokenResponse:
        // { _id, name, email, phone, role, profilePicture, loyaltyPoints, accessToken }
        const newToken = data.accessToken;
        localStorage.setItem("accessToken", newToken);
        window.dispatchEvent(new CustomEvent("accessTokenChanged", { detail: newToken }));

        dispatchTokenRefreshed(newToken);

        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem("accessToken");
        window.dispatchEvent(new CustomEvent("accessTokenChanged", { detail: null }));
        window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
