import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../hooks/index";
import { useCart } from "../../hooks/index";
import { useNotifications } from "../../hooks/index";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation(); // Added to detect active tab
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { unreadCount, openDrawer } = useNotifications();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    navigate("/login");
  };

  // Helper to check if link is active
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-2xl bg-gradient-to-r from-orange-200/95 via-orange-100/95 to-rose-200/95 border-b border-orange-200/50 shadow-md shadow-orange-900/5">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-black text-orange-700 transition-transform duration-300 hover:scale-105"
        >
          🍔 F3
        </Link>

        {/* Mobile Menu */}
        <Link
          to="/menu"
          className="md:hidden px-4 py-2 rounded-full bg-white text-sm font-bold text-orange-700 shadow-sm transition"
        >
          Menu
        </Link>

        {/* Desktop Navigation - Enhanced Contrast Capsule */}
        <div className="hidden md:flex items-center gap-1 rounded-full bg-white/75 backdrop-blur-md px-1.5 py-1.5 border border-white/60 shadow-inner">
          {[
            { name: "Menu", path: "/menu" },
            { name: "Orders", path: "/orders" },
            { name: "Favorites", path: "/favorites" },
            { name: "Loyalty", path: "/loyalty" },
            { name: "Coupons", path: "/coupons" },
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                isActive(item.path)
                  ? "bg-orange-600 text-white shadow-sm"
                  : "text-gray-800 hover:bg-white/90 hover:text-orange-600"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button
            onClick={openDrawer}
            className="relative w-10 h-10 rounded-full bg-white border border-orange-100 shadow-sm flex items-center justify-center hover:scale-105 hover:border-orange-300 transition-all duration-300"
          >
            <span className="text-lg">🔔</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow animate-pulse">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative w-10 h-10 rounded-full bg-white border border-orange-100 shadow-sm flex items-center justify-center hover:scale-105 hover:border-orange-300 transition-all duration-300"
          >
            <span className="text-lg">🛒</span>
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Link>

          {/* Profile */}
          {user && (
            <div className="relative group">
              <button className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-600 to-amber-500 p-[2px] shadow-md transition-transform duration-300 hover:scale-105">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-orange-700 overflow-hidden">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user.name?.[0]?.toUpperCase()
                  )}
                </div>
              </button>

              {/* Dropdown */}
              <div className="absolute right-0 top-12 w-60 rounded-2xl bg-white border border-orange-100 shadow-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                <div className="px-4 py-3 border-b border-orange-50">
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user.email}
                  </p>
                </div>

                <div className="md:hidden border-b border-orange-50 py-1">
                  {["Orders", "Favorites", "Loyalty", "Coupons"].map((tab) => (
                    <Link
                      key={tab}
                      to={`/${tab.toLowerCase()}`}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                    >
                      {tab}
                    </Link>
                  ))}
                </div>

                <Link
                  to="/profile"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                >
                  Profile
                </Link>

                <Link
                  to="/addresses"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                >
                  Addresses
                </Link>

                {user.role === "owner" && (
                  <Link
                    to="/owner"
                    className="block px-4 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-50 transition"
                  >
                    Owner Dashboard
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;