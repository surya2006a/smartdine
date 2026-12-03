import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../hooks/index";

const NAV_ITEMS = [
  { to: "/owner",            label: "Dashboard",    icon: "📊" },
  { to: "/owner/orders",     label: "Orders",       icon: "📦" },
  { to: "/owner/foods",      label: "Foods",        icon: "🍽️" },
  { to: "/owner/categories",  label: "Categories",  icon: "🗂️" },
  { to: "/owner/coupons",    label: "Coupons",      icon: "🎟️" },
  { to: "/owner/users",      label: "Users",        icon: "👥" },
  { to: "/owner/analytics",  label: "Analytics",    icon: "📈" },
  { to: "/owner/settings",   label: "Settings",     icon: "⚙️" },
];

const OwnerLayout = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-white border-r border-gray-100 flex flex-col">
        <div className="px-4 py-4 border-b border-gray-100">
          <p className="font-bold text-orange-500 text-lg">🍔 F3</p>
          <p className="text-xs text-gray-400 mt-0.5">Owner panel</p>
        </div>

        <nav className="flex-1 py-3 space-y-0.5 px-2">
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/owner"}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition
                ${isActive
                  ? "bg-orange-50 text-orange-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`
              }
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-medium truncate">{user?.name}</p>
          <button
            onClick={handleLogout}
            className="text-xs text-red-500 hover:underline mt-1"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default OwnerLayout;
