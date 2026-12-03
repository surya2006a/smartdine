import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ownerApi } from "../../api/ownerApi";
import { orderApi } from "../../api/orderApi";
import { useSocket } from "../../hooks/index";
import { formatPrice } from "../../utils/formatCurrency";
import { formatDateTime } from "../../utils/formatDate";
import { STATUS_COLORS } from "../../utils/constants";
import { socketLog } from "../../utils/socketLogger";

const StatCard = ({ icon, label, value, sub }) => (
  <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
    <p className="text-2xl mb-2">{icon}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const { subscribe } = useSocket();

  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [range, setRange] = useState("30");

  const loadData = async (days) => {
    setLoading(true);

    try {
      const endDate = new Date();
      const startDate = new Date();

      if (days === "1") {
        // today only
      } else if (days === "7") {
        startDate.setDate(startDate.getDate() - 7);
      } else {
        startDate.setDate(startDate.getDate() - 30);
      }

      const [a, o] = await Promise.all([
        ownerApi.getAnalytics(
          formatLocalDate(startDate),
          formatLocalDate(endDate)
        ),
        orderApi.getAllOrders(),
      ]);

      setAnalytics(a.data);
      setOrders(o.data.slice(0, 8));
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(range);
  }, [range]);

  useEffect(() => {
    const handleOrderPlaced = (order) => {
      socketLog("Order Placed Event", order._id);
      socketLog("Admin Event", "order_placed", order._id);
      setOrders((prev) => {
        const without = prev.filter((o) => o._id !== order._id);
        return [order, ...without].slice(0, 8);
      });
    };

    const handleOrdersUpdated = (order) => {
      socketLog("Admin Event", "orders_updated", order._id);
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        if (!exists) return prev;
        return prev.map((o) => (o._id === order._id ? order : o));
      });
    };

    const unsubPlaced  = subscribe("order_placed", handleOrderPlaced);
    const unsubUpdated = subscribe("orders_updated", handleOrdersUpdated);

    return () => {
      unsubPlaced();
      unsubUpdated();
    };
  }, [subscribe]);

  if (loading) {
    return <div className="p-8 text-gray-400">Loading…</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard
        </h1>

        <div className="flex gap-2">
          <button
            onClick={() => setRange("1")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              range === "1"
                ? "bg-orange-500 text-white"
                : "bg-white border"
            }`}
          >
            Today
          </button>

          <button
            onClick={() => setRange("7")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              range === "7"
                ? "bg-orange-500 text-white"
                : "bg-white border"
            }`}
          >
            7 Days
          </button>

          <button
            onClick={() => setRange("30")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              range === "30"
                ? "bg-orange-500 text-white"
                : "bg-white border"
            }`}
          >
            30 Days
          </button>
        </div>
      </div>

      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="💰"
            label={`Revenue (${range === "1" ? "Today" : `${range}d`})`}
            value={formatPrice(analytics.totalRevenue)}
          />

          <StatCard
            icon="📦"
            label={`Orders (${range === "1" ? "Today" : `${range}d`})`}
            value={analytics.totalOrders}
          />

          <StatCard
            icon="👥"
            label={`Customers (${range === "1" ? "Today" : `${range}d`})`}
            value={analytics.totalCustomers}
          />

          <StatCard
            icon="✅"
            label="Delivered"
            value={analytics.statusBreakdown.Delivered}
            sub={`${analytics.statusBreakdown.Pending} pending`}
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">
            Recent orders
          </h2>

          <button
            onClick={() => navigate("/owner/orders")}
            className="text-sm text-orange-500 hover:underline"
          >
            View all →
          </button>
        </div>

        <div className="divide-y divide-gray-50">
          {orders.map((o) => (
            <div
              key={o._id}
              onClick={() =>
                navigate(`/owner/orders/${o._id}`, {
                  state: { order: o },
                })
              }
              className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">
                  #{o._id.slice(-6).toUpperCase()}
                </p>

                <p className="text-xs text-gray-400">
                  {o.user?.name} · {formatDateTime(o.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[o.status]}`}
                >
                  {o.status}
                </span>

                <span className="text-sm font-semibold text-gray-900">
                  {formatPrice(o.totalAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
