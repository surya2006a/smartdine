import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { orderApi } from "../../api/orderApi";
import { useSocket } from "../../hooks/index";
import { formatDateTime } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatCurrency";
import { STATUS_COLORS, ORDER_STATUS_LIST } from "../../utils/constants";
import { socketLog } from "../../utils/socketLogger";

const OrderHistoryPage = () => {
  const navigate = useNavigate();
  const { subscribe } = useSocket();
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await orderApi.getMyOrders();
        setOrders(data);
      } catch {
        // handled by axios interceptor toast
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const handleStatusUpdate = ({ orderId, status, order: updatedOrder }) => {
      socketLog("Order Status Updated Event", { orderId, status });

      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, ...updatedOrder, status } : o
        )
      );
    };

    return subscribe("order_status_updated", handleStatusUpdate);
  }, [subscribe]);

  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading orders…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Your orders</h1>

      {/* Status filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {["all", ...ORDER_STATUS_LIST].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition
              ${filter === s ? "bg-orange-500 text-white border-orange-500" : "bg-white text-gray-600 border-gray-200"}`}
          >
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🛍️</p>
          <p>{filter === "all" ? "No orders yet" : `No ${filter} orders`}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order._id}
              onClick={() => navigate(`/orders/${order._id}`, { state: { order } })}
              className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900">
                  #{order._id.slice(-6).toUpperCase()}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_COLORS[order.status]}`}>
                  {order.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-1">
                {order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
              </p>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{formatDateTime(order.createdAt)}</span>
                <span className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
