import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { foodApi } from "../../api/foodApi";
import { favoriteApi } from "../../api/favoriteApi";
import { useCart } from "../../hooks/index";
import { formatPrice } from "../../utils/formatCurrency";
import { FOOD_TYPE_COLORS } from "../../utils/constants";

const FoodDetailPage = () => {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { addToCart } = useCart();

  const [food, setFood]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [quantity, setQuantity]       = useState(1);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [isFavorite, setIsFavorite]   = useState(false);
  const [adding, setAdding]           = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [foodRes, favRes] = await Promise.all([
          foodApi.getById(id),
          favoriteApi.checkFavorite(id),
        ]);
        setFood(foodRes.data);
        setIsFavorite(favRes.data.isFavorite);
      } catch {
        toast.error("Food not found");
        navigate("/menu");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) => {
      const exists = prev.find((a) => a.name === addOn.name);
      return exists
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, { name: addOn.name, price: addOn.price }];
    });
  };

  const addOnTotal = selectedAddOns.reduce((s, a) => s + a.price, 0);
  const itemTotal  = (food ? food.price + addOnTotal : 0) * quantity;

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(food._id, quantity, selectedAddOns);
      toast.success(`${food.name} added to cart`);
      navigate("/cart");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteApi.removeFavorite(food._id);
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await favoriteApi.addFavorite(food._id);
        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to update favorites");
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading…</div>;
  if (!food)   return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-orange-500 mb-4 hover:underline">
        ← Back
      </button>

      {/* Image */}
      <div className="relative rounded-2xl overflow-hidden h-64 bg-gray-100 mb-6">
        {food.image
          ? <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-6xl">🍽️</div>}

        <button
          onClick={toggleFavorite}
          className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full shadow flex items-center justify-center text-xl"
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      {/* Info */}
      <div className="flex items-start justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">{food.name}</h1>
        <span className={`text-xs border rounded px-2 py-0.5 font-medium ${FOOD_TYPE_COLORS[food.foodType]}`}>
          {food.foodType}
        </span>
      </div>

      <p className="text-sm text-gray-500 mb-1">{food.category?.name ?? "Uncategorized"}</p>
      <p className="text-gray-600 text-sm mb-4">{food.description}</p>
      <p className="text-2xl font-bold text-orange-500 mb-6">{formatPrice(food.price)}</p>

      {/* Add-ons */}
      {food.addOns?.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Add-ons</h3>
          <div className="space-y-2">
            {food.addOns.map((addOn) => {
              const selected = selectedAddOns.some((a) => a.name === addOn.name);
              return (
                <label
                  key={addOn.name}
                  className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition
                    ${selected ? "border-orange-400 bg-orange-50" : "border-gray-200 hover:bg-gray-50"}`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleAddOn(addOn)}
                      className="accent-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-800">{addOn.name}</span>
                  </div>
                  <span className="text-sm text-gray-600">+{formatPrice(addOn.price)}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div className="flex items-center gap-4 mb-6">
        <span className="text-sm font-medium text-gray-700">Quantity</span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 font-bold"
          >
            −
          </button>
          <span className="font-bold w-6 text-center">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => q + 1)}
            className="w-8 h-8 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
          >
            +
          </button>
        </div>
      </div>

      {/* Add to cart */}
      {food.isAvailable ? (
        <button
          onClick={handleAddToCart}
          disabled={adding}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
        >
          {adding ? "Adding…" : `Add to cart — ${formatPrice(itemTotal)}`}
        </button>
      ) : (
        <div className="w-full bg-gray-100 text-gray-400 font-semibold py-3 rounded-xl text-center">
          Currently unavailable
        </div>
      )}
    </div>
  );
};

export default FoodDetailPage;
