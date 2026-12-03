// src/components/home/FoodCard.jsx
//
// Pure presentation for a single featured-dish card. Receives the food
// object and an onClick handler from HomePage.jsx — no API calls, no
// navigation logic lives here.

import { formatPrice } from "../../utils/formatCurrency";

const FoodCard = ({ food, onClick }) => (
  <div
    onClick={onClick}
    className="group bg-white/70 backdrop-blur-md border border-white/60 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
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

export default FoodCard;
