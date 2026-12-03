import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/index";

// ── Spinner shown during initial session check ─────────────────────────────────
const FullPageSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// ── Requires authenticated user (any role) ─────────────────────────────────────
export const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();
  const location            = useLocation();

  if (isLoading) return <FullPageSpinner />;

  return user
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />;
};

// ── Requires role === "owner" ──────────────────────────────────────────────────
export const OwnerRoute = () => {
  const { user, isLoading } = useAuth();
  const location            = useLocation();

  if (isLoading) return <FullPageSpinner />;

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return user.role === "owner"
    ? <Outlet />
    : <Navigate to="/" replace />;
};
