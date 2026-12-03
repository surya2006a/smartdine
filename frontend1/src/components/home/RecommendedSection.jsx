// src/components/home/RecommendedSection.jsx
//
// Replaces the old "Featured dishes" grid. Shows the customer's most
// recent order (if any) plus a small set of food recommendations biased
// toward that order's category. Falls back gracefully to a plain random
// selection when there's no order history or the orders call fails —
// the section simply hides the "last order" card and still shows
// recommendations.
//
// Data flow lives entirely in HomePage.jsx; this component is presentation
// only and receives everything as props.

import { formatPrice } from "../../utils/formatCurrency";

const LastOrderCard = ({ order, onViewOrder }) => {
  if (!order) return null;

  const itemNames = order.items.map((i) => i.name).join(", ");
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      onClick={onViewOrder}
      className="bg-white rounded-2xl border border-orange-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center gap-4"
    >
      <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-2xl shrink-0">
        🧾
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-0.5">
          Order it again
        </p>
        <p className="font-semibold text-gray-900 text-sm truncate">{itemNames}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {itemCount} item{itemCount > 1 ? "s" : ""} · {formatPrice(order.totalAmount)} · {order.status}
        </p>
      </div>
      <span className="text-orange-500 text-sm font-semibold shrink-0">View →</span>
    </div>
  );
};

const RecommendedFoodCard = ({ food, onClick }) => (
  <div
    onClick={onClick}
    className="group bg-white rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-orange-50"
  >
    <div className="h-32 sm:h-36 bg-orange-50 overflow-hidden">
      {food.image ? (
        <img
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-3xl">🍽️</div>
      )}
    </div>
    <div className="p-3.5">
      <p className="font-semibold text-sm text-gray-900 truncate">{food.name}</p>
      <p className="text-sm font-bold text-orange-500 mt-0.5">{formatPrice(food.price)}</p>
    </div>
  </div>
);

const RecommendedSection = ({ lastOrder, recommendations, onViewOrder, onSelectFood }) => {
  if (!lastOrder && recommendations.length === 0) return null;

  return (
    <div className="mb-10">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        {lastOrder ? "Picked for you" : "You might like"}
      </h2>

      {lastOrder && (
        <div className="mb-4">
          <LastOrderCard order={lastOrder} onViewOrder={onViewOrder} />
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {recommendations.map((food) => (
            <RecommendedFoodCard
              key={food._id}
              food={food}
              onClick={() => onSelectFood(food)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendedSection;
