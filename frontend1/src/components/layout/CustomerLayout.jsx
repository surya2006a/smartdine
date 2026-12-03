import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import NotificationDrawer from "../notification/NotificationDrawer";
import AppBackground from "./AppBackground";

const CustomerLayout = () => (
  <div className="relative min-h-screen">
    {/* Shared animated background — fixed behind every customer-facing page.
        Pages render content on top of this; they should not set their own
        page-level background. */}
    <AppBackground />

    <Navbar />
    <NotificationDrawer />
    <main className="relative">
      <Outlet />
    </main>
    <footer className="relative text-center text-xs text-gray-400 py-6 border-t border-gray-100 mt-12">
      © {new Date().getFullYear()} F3. All rights reserved.
    </footer>
  </div>
);

export default CustomerLayout;
