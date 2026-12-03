import { createContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../api/authApi";


export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // user shape: { _id, name, email, phone, role, profilePicture, loyaltyPoints }
  const [user, setUser]       = useState(null);
  const [isLoading, setLoading] = useState(true);

  // ── Session check on mount ─────────────────────────────────────────────────
  // GET /auth/profile uses the stored accessToken.
  // If it's expired, the axiosInstance interceptor will attempt a refresh via cookie.
  const checkSession = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) { setLoading(false); return; }

    try {
      const { data } = await authApi.getProfile();
      setUser(data);
    } catch {
      localStorage.removeItem("accessToken");
      window.dispatchEvent(new CustomEvent("accessTokenChanged", { detail: null }));
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkSession(); }, [checkSession]);

  // ── Login ──────────────────────────────────────────────────────────────────
  // Response: { _id, name, email, phone, role, profilePicture, loyaltyPoints, accessToken }
  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    localStorage.setItem("accessToken", data.accessToken);
    window.dispatchEvent(new CustomEvent("accessTokenChanged", { detail: data.accessToken }));
    const { accessToken, ...userFields } = data;
    setUser(userFields);
    return userFields;
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // still clear client state even if request fails
    } finally {
      localStorage.removeItem("accessToken");
      window.dispatchEvent(new CustomEvent("accessTokenChanged", { detail: null }));
      setUser(null);
    }
  };

  // ── Update profile locally (after PUT /auth/profile) ──────────────────────
  // Response: { _id, name, email, phone, profilePicture, loyaltyPoints, role }
  const updateUser = (updatedFields) => {
    setUser((prev) => ({ ...prev, ...updatedFields }));
  };

  // ── Update loyalty balance locally (after order placement) ────────────────
  const deductLoyaltyPoints = (points) => {
    setUser((prev) =>
      prev ? { ...prev, loyaltyPoints: Math.max(0, prev.loyaltyPoints - points) } : prev
    );
  };

  const addLoyaltyPoints = (points) => {
    setUser((prev) =>
      prev ? { ...prev, loyaltyPoints: prev.loyaltyPoints + points } : prev
    );
  };

  const isOwner    = user?.role === "owner";
  const isCustomer = user?.role === "customer";

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isOwner,
        isCustomer,
        login,
        logout,
        updateUser,
        deductLoyaltyPoints,
        addLoyaltyPoints,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
