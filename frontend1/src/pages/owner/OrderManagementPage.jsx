import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { orderApi } from "../../api/orderApi";
import { useSocket } from "../../hooks/index";
import { formatDateTime } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatCurrency";
import { STATUS_COLORS, ORDER_STATUS_LIST } from "../../utils/constants";
import { socketLog } from "../../utils/socketLogger";

const OrderManagementPage = () => {
  const navigate = useNavigate();
  const { subscribe } = useSocket();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    orderApi.getAllOrders()
      // getAllOrders populates user: { name, email, loyaltyPoints }
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleOrderPlaced = (order) => {
      socketLog("Order Placed Event", order._id);
      socketLog("Admin Event", "order_placed", order._id);
      setOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        return [order, ...prev];
      });
    };

    const handleOrdersUpdated = (order) => {
      socketLog("Admin Event", "orders_updated", order._id);
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        if (exists) {
          return prev.map((o) => (o._id === order._id ? order : o));
        }
        return [order, ...prev];
      });
    };

    const unsubPlaced  = subscribe("order_placed", handleOrderPlaced);
    const unsubUpdated = subscribe("orders_updated", handleOrdersUpdated);

    return () => {
      unsubPlaced();
      unsubUpdated();
    };
  }, [subscribe]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await orderApi.updateStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      toast.success(`Order updated to "${newStatus}"`);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  if (loading) return <div className="p-8 text-gray-400">Loading…</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Orders</h1>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {["all", ...ORDER_STATUS_LIST].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition
              ${filter === s ? "bg-orange-500 text-white border-orange-500" : "bg-white text-gray-600 border-gray-200"}`}
          >
            {s === "all" ? `All (${orders.length})` : `${s} (${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">No orders</div>
          ) : (
            filtered.map((order) => (
              <div key={order._id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50">
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => navigate(`/owner/orders/${order._id}`, { state: { order } })}
                >
                  <p className="text-sm font-semibold text-gray-900">#{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">{order.user?.name} · {order.orderType} · {formatDateTime(order.createdAt)}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                  </p>
                </div>

                <span className="text-sm font-bold text-gray-900 shrink-0">{formatPrice(order.totalAmount)}</span>

                {/* Inline status update */}
                <select
                  value={order.status}
                  disabled={updatingId === order._id || order.status === "Delivered" || order.status === "Cancelled"}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  className={`text-xs border rounded-lg px-2 py-1.5 font-medium focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-50 shrink-0
                    ${STATUS_COLORS[order.status]}`}
                >
                  {ORDER_STATUS_LIST.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagementPage;
