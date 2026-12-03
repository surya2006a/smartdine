import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { orderApi } from "../../api/orderApi";
import { useSocket } from "../../hooks/index";
import { formatDateTime } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatCurrency";
import { STATUS_COLORS, ORDER_STATUSES, CANCEL_WINDOW_MS } from "../../utils/constants";
import { socketLog } from "../../utils/socketLogger";

// Status timeline steps in order
const STATUS_STEPS = [
  ORDER_STATUSES.PENDING,
  ORDER_STATUSES.PREPARING,
  ORDER_STATUSES.OUT_FOR_DELIVERY,
  ORDER_STATUSES.DELIVERED,
];

const OrderDetailPage = () => {
  const { id }       = useParams();
  const location     = useLocation();
  const navigate     = useNavigate();
  const { subscribe } = useSocket();

  // ⚠️ No GET /orders/:id endpoint — get order from router state or re-fetch list
  const [order, setOrder]       = useState(location.state?.order ?? null);
  const [loading, setLoading]   = useState(!order);
  const [cancelling, setCancelling] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null); // seconds until cancel window closes

  // If no order in state, fetch the full list and find by id
  useEffect(() => {
    if (order) return;
    const load = async () => {
      try {
        const { data } = await orderApi.getMyOrders();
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
    const handleStatusUpdate = ({ orderId, status, order: updatedOrder }) => {
      if (orderId !== id) return;

      socketLog("Order Status Updated Event", { orderId, status });
      setOrder((prev) => (prev ? { ...prev, ...updatedOrder, status } : updatedOrder));
    };

    return subscribe("order_status_updated", handleStatusUpdate);
  }, [subscribe, id]);

  // Countdown timer for cancel window (1 minute from createdAt)
  useEffect(() => {
    if (!order || order.status !== ORDER_STATUSES.PENDING) return;

    const tick = () => {
      const elapsed = Date.now() - new Date(order.createdAt).getTime();
      const remaining = Math.max(0, CANCEL_WINDOW_MS - elapsed);
      setTimeLeft(Math.ceil(remaining / 1000));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [order]);

  const canCancel =
    order?.status === ORDER_STATUSES.PENDING && timeLeft > 0;

  const handleCancel = async () => {
    if (!canCancel) return;
    setCancelling(true);
    try {
      // POST /orders/:id/cancel
      const { data } = await orderApi.cancelOrder(order._id);
      setOrder(data.order);
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Could not cancel order");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading order…</div>;
  if (!order)  return <div className="p-8 text-center text-gray-500">Order not found.</div>;

  const isCancelled   = order.status === ORDER_STATUSES.CANCELLED;
  const currentStep   = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate("/orders")} className="text-sm text-orange-500 mb-4 hover:underline">
        ← Back to orders
      </button>

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">
          Order #{order._id.slice(-6).toUpperCase()}
        </h1>
        <span className={`text-xs px-3 py-1 rounded-full font-medium border ${STATUS_COLORS[order.status]}`}>
          {order.status}
        </span>
      </div>

      <p className="text-sm text-gray-500 mb-6">{formatDateTime(order.createdAt)}</p>

      {/* Status Timeline (not shown if cancelled) */}
      {!isCancelled && (
        <div className="flex items-center mb-8">
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex-1 flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2
                    ${i <= currentStep
                      ? "bg-orange-500 border-orange-500 text-white"
                      : "bg-white border-gray-300 text-gray-400"}`}
                >
                  {i < currentStep ? "✓" : i + 1}
                </div>
                <span className="text-xs text-gray-500 mt-1 text-center w-16 leading-tight">{step}</span>
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${i < currentStep ? "bg-orange-500" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-200 divide-y mb-4">
        {order.items.map((item, i) => (
          <div key={i} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-gray-900">{item.name}</p>
              {item.selectedAddOns?.length > 0 && (
                <p className="text-xs text-gray-500">
                  + {item.selectedAddOns.map((a) => a.name).join(", ")}
                </p>
              )}
              <p className="text-xs text-gray-500">x{item.quantity}</p>
            </div>
            <p className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 text-sm mb-4">
        <div className="flex justify-between text-gray-600">
          <span>Order type</span>
          <span className="capitalize">{order.orderType}</span>
        </div>
        {order.deliveryAddress && (
          <div className="flex justify-between text-gray-600">
            <span>Delivery to</span>
            <span className="text-right max-w-[60%]">
              {order.deliveryAddress.address}, {order.deliveryAddress.city}
            </span>
          </div>
        )}
        {order.couponCode && (
          <div className="flex justify-between text-green-600">
            <span>Coupon ({order.couponCode})</span>
            <span>−{formatPrice(order.discountAmount)}</span>
          </div>
        )}
        {order.pointsRedeemed > 0 && (
          <div className="flex justify-between text-purple-600">
            <span>Points redeemed ({order.pointsRedeemed} pts)</span>
            <span>−{formatPrice(order.pointsRedeemed)}</span>
          </div>
        )}
        {order.pointsEarned > 0 && (
          <div className="flex justify-between text-blue-600">
            <span>Points earned</span>
            <span>+{order.pointsEarned} pts</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
          <span>Total</span>
          <span>{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      {/* Cancel button with countdown */}
      {order.status === ORDER_STATUSES.PENDING && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          {canCancel ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-yellow-800">
                Cancel window: <strong>{timeLeft}s</strong> remaining
              </p>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-lg disabled:opacity-60"
              >
                {cancelling ? "Cancelling…" : "Cancel order"}
              </button>
            </div>
          ) : (
            <p className="text-sm text-yellow-800">
              Cancellation window has passed (1 minute from order placement).
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
