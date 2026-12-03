import { useLocation, useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/formatCurrency";

const OrderSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order    = location.state?.order;

  if (!order) {
    navigate("/orders");
    return null;
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Order placed!</h1>
        <p className="text-gray-500 mb-1">
          Order <span className="font-semibold">#{order._id.slice(-6).toUpperCase()}</span>
        </p>
        <p className="text-gray-500 mb-6">
          Total: <span className="font-semibold">{formatPrice(order.totalAmount)}</span>
        </p>

        {order.orderType === "delivery" && (
          <p className="text-sm text-gray-500 mb-4">
            We'll notify you when your order is out for delivery.
          </p>
        )}
        {order.orderType === "dine-in" && (
          <p className="text-sm text-gray-500 mb-4">
            Your table order has been placed. We'll have it ready shortly.
          </p>
        )}

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate(`/orders/${order._id}`, { state: { order } })}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-medium transition"
          >
            Track order
          </button>
          <button
            onClick={() => navigate("/menu")}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-5 py-2 rounded-lg font-medium transition"
          >
            Order more
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
