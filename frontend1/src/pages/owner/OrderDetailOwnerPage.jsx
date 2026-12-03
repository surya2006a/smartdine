import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { orderApi } from "../../api/orderApi";
import { useSocket } from "../../hooks/index";
import { formatDateTime } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatCurrency";
import { STATUS_COLORS, ORDER_STATUS_LIST } from "../../utils/constants";
import { socketLog } from "../../utils/socketLogger";

const OrderDetailOwnerPage = () => {
  const { id }     = useParams();
  const location   = useLocation();
  const navigate   = useNavigate();
  const { subscribe } = useSocket();

  const [order, setOrder]     = useState(location.state?.order ?? null);
  const [loading, setLoading] = useState(!order);
  const [updating, setUpdating] = useState(false);

  // Fetch from all orders if not in state
  useEffect(() => {
    if (order) return;
    const load = async () => {
      try {
        const { data } = await orderApi.getAllOrders();
        const found = data.find((o) => o._id === id);
        if (found) setOrder(found);
        else toast.error("Order not found");
      } catch {
        toast.error("Failed to load order");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, order]);

  useEffect(() => {
    const handleOrdersUpdated = (updatedOrder) => {
      if (updatedOrder._id !== id) return;

      socketLog("Admin Event", "orders_updated", updatedOrder._id);
      setOrder(updatedOrder);
    };

    return subscribe("orders_updated", handleOrdersUpdated);
  }, [subscribe, id]);

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const { data } = await orderApi.updateStatus(order._id, newStatus);
      setOrder(data);
      toast.success(`Status updated to "${newStatus}"`);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to update");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-400">Loading…</div>;
  if (!order)  return <div className="p-8 text-gray-400">Order not found.</div>;

  const isFinal = order.status === "Delivered" || order.status === "Cancelled";

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate("/owner/orders")} className="text-sm text-orange-500 mb-4 hover:underline">
        ← Back to orders
      </button>

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">
          Order #{order._id.slice(-6).toUpperCase()}
        </h1>
        <span className={`text-xs px-3 py-1 rounded-full border font-medium ${STATUS_COLORS[order.status]}`}>
          {order.status}
        </span>
      </div>

      {/* Customer info */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Customer</h3>
        <p className="text-sm text-gray-900">{order.user?.name ?? "—"}</p>
        <p className="text-xs text-gray-400">{order.user?.email}</p>
        <p className="text-xs text-gray-400 mt-1">Placed: {formatDateTime(order.createdAt)}</p>
        <p className="text-xs text-gray-400">Type: <span className="capitalize">{order.orderType}</span></p>
        {order.deliveryAddress && (
          <p className="text-xs text-gray-400 mt-1">
            📍 {order.deliveryAddress.address}, {order.deliveryAddress.city}, {order.deliveryAddress.pincode}
          </p>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-100 divide-y mb-4">
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between items-center px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{item.name} x{item.quantity}</p>
              {item.selectedAddOns?.length > 0 && (
                <p className="text-xs text-gray-400">+ {item.selectedAddOns.map((a) => a.name).join(", ")}</p>
              )}
            </div>
            <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
        <div className="px-4 py-3 flex justify-between font-bold text-gray-900">
          <span>Total</span>
          <span>{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      {/* Discounts */}
      {(order.discountAmount > 0 || order.pointsRedeemed > 0) && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 text-sm space-y-1">
          {order.couponCode && (
            <div className="flex justify-between text-green-600">
              <span>Coupon ({order.couponCode})</span>
              <span>−{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          {order.pointsRedeemed > 0 && (
            <div className="flex justify-between text-purple-600">
              <span>Loyalty redeemed ({order.pointsRedeemed} pts)</span>
              <span>−{formatPrice(order.pointsRedeemed)}</span>
            </div>
          )}
          {order.pointsEarned > 0 && (
            <div className="flex justify-between text-blue-600">
              <span>Points awarded</span>
              <span>+{order.pointsEarned} pts</span>
            </div>
          )}
        </div>
      )}

      {/* Status update */}
      {!isFinal && (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Update status</h3>
          <div className="flex flex-wrap gap-2">
            {ORDER_STATUS_LIST.filter((s) => s !== order.status).map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                disabled={updating}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 disabled:opacity-50 transition"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailOwnerPage;
