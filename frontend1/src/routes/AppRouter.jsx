import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute, OwnerRoute } from "./guards";

// ── Auth pages (small, load eagerly) ─────────────────────────────────────────
import LoginPage         from "../pages/auth/LoginPage";
import RegisterPage      from "../pages/auth/RegisterPage";
import VerifyEmailPage   from "../pages/auth/VerifyEmailPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage  from "../pages/auth/ResetPasswordPage";

// ── Customer layouts + pages (eager — main bundle) ───────────────────────────
import CustomerLayout    from "../components/layout/CustomerLayout";
import HomePage          from "../pages/customer/HomePage";
import MenuPage          from "../pages/customer/MenuPage";
import FoodDetailPage    from "../pages/customer/FoodDetailPage";
import FavoritesPage     from "../pages/customer/FavoritesPage";
import CartPage          from "../pages/customer/CartPage";
import CheckoutPage      from "../pages/customer/CheckoutPage";
import OrderSuccessPage  from "../pages/customer/OrderSuccessPage";
import OrderHistoryPage  from "../pages/customer/OrderHistoryPage";
import OrderDetailPage   from "../pages/customer/OrderDetailPage";
import ProfilePage       from "../pages/customer/ProfilePage";
import AddressPage       from "../pages/customer/AddressPage";
import LoyaltyPage       from "../pages/customer/LoyaltyPage";
import CouponsPage       from "../pages/customer/CouponsPage";
import NotificationsPage from "../pages/customer/NotificationsPage";

// ── Owner pages (lazy — separate chunk, customers never download) ─────────────
const OwnerLayout             = lazy(() => import("../components/layout/OwnerLayout"));
const OwnerDashboardPage      = lazy(() => import("../pages/owner/DashboardPage"));
const FoodManagementPage      = lazy(() => import("../pages/owner/FoodManagementPage"));
const FoodFormPage            = lazy(() => import("../pages/owner/FoodFormPage"));
const CategoryManagementPage  = lazy(() => import("../pages/owner/CategoryManagementPage"));
const OrderManagementPage     = lazy(() => import("../pages/owner/OrderManagementPage"));
const OrderDetailOwnerPage    = lazy(() => import("../pages/owner/OrderDetailOwnerPage"));
const CouponManagementPage    = lazy(() => import("../pages/owner/CouponManagementPage"));
const UserManagementPage      = lazy(() => import("../pages/owner/UserManagementPage"));
const OwnerSettingsPage       = lazy(() => import("../pages/owner/SettingsPage"));
const AnalyticsPage           = lazy(() => import("../pages/owner/AnalyticsPage"));

const OwnerFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const AppRouter = () => (
  <BrowserRouter>
    <Routes>

      {/* ── Auth (public) ───────────────────────────────────────────────── */}
      <Route path="/login"                   element={<LoginPage />} />
      <Route path="/register"                element={<RegisterPage />} />
      <Route path="/verify-email"            element={<VerifyEmailPage />} />
      <Route path="/forgot-password"         element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token"   element={<ResetPasswordPage />} />

      {/* ── Customer (protected) ────────────────────────────────────────── */}
      <Route element={<ProtectedRoute />}>
        <Route element={<CustomerLayout />}>
          <Route path="/"               element={<HomePage />} />
          <Route path="/menu"           element={<MenuPage />} />
          <Route path="/food/:id"       element={<FoodDetailPage />} />
          <Route path="/favorites"      element={<FavoritesPage />} />
          <Route path="/cart"           element={<CartPage />} />
          <Route path="/checkout"       element={<CheckoutPage />} />
          <Route path="/order-success"  element={<OrderSuccessPage />} />
          <Route path="/orders"         element={<OrderHistoryPage />} />
          <Route path="/orders/:id"     element={<OrderDetailPage />} />
          <Route path="/profile"        element={<ProfilePage />} />
          <Route path="/addresses"      element={<AddressPage />} />
          <Route path="/loyalty"        element={<LoyaltyPage />} />
          <Route path="/coupons"        element={<CouponsPage />} />
          <Route path="/notifications"  element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* ── Owner (role-protected, lazy-loaded) ─────────────────────────── */}
      <Route element={<OwnerRoute />}>
        <Route
          element={
            <Suspense fallback={<OwnerFallback />}>
              <OwnerLayout />
            </Suspense>
          }
        >
          <Route path="/owner"                  element={<Suspense fallback={<OwnerFallback />}><OwnerDashboardPage /></Suspense>} />
          <Route path="/owner/foods"            element={<Suspense fallback={<OwnerFallback />}><FoodManagementPage /></Suspense>} />
          <Route path="/owner/categories"       element={<Suspense fallback={<OwnerFallback />}><CategoryManagementPage /></Suspense>}/>
          <Route path="/owner/foods/new"        element={<Suspense fallback={<OwnerFallback />}><FoodFormPage /></Suspense>} />
          <Route path="/owner/foods/:id/edit"   element={<Suspense fallback={<OwnerFallback />}><FoodFormPage /></Suspense>} />
          <Route path="/owner/orders"           element={<Suspense fallback={<OwnerFallback />}><OrderManagementPage /></Suspense>} />
          <Route path="/owner/orders/:id"       element={<Suspense fallback={<OwnerFallback />}><OrderDetailOwnerPage /></Suspense>} />
          <Route path="/owner/coupons"          element={<Suspense fallback={<OwnerFallback />}><CouponManagementPage /></Suspense>} />
          <Route path="/owner/users"            element={<Suspense fallback={<OwnerFallback />}><UserManagementPage /></Suspense>} />
          <Route path="/owner/settings"         element={<Suspense fallback={<OwnerFallback />}><OwnerSettingsPage /></Suspense>} />
          <Route path="/owner/analytics"        element={<Suspense fallback={<OwnerFallback />}><AnalyticsPage /></Suspense>} />
        </Route>
      </Route>

      {/* ── Fallback ─────────────────────────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  </BrowserRouter>
);

export default AppRouter;
