import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { favoriteApi } from "../../api/favoriteApi";
import { useCart } from "../../hooks/index";
import { formatPrice } from "../../utils/formatCurrency";

const FavoritesPage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    favoriteApi
      .getFavorites()
      .then(({ data }) => setFavorites(data))
      .catch(() => toast.error("Failed to load favorites"))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (foodId) => {
    try {
      await favoriteApi.removeFavorite(foodId);

      setFavorites((prev) =>
        prev.filter((food) => food._id !== foodId)
      );

      toast.success("Removed from favorites");
    } catch {
      toast.error("Failed to remove");
    }
  };

  const handleAddToCart = async (food) => {
    setAddingId(food._id);

    try {
      await addToCart(food._id, 1);

      toast.success(`${food.name} added to cart`);
    } catch (err) {
      toast.error(
        err.response?.data?.message ?? "Failed to add"
      );
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Favorites
      </h1>

      {favorites.length === 0 ? (

        <div className="text-center py-16 text-gray-400">

          <p className="text-4xl mb-3">
            🤍
          </p>

          <p>No favorites yet</p>

          <button
            onClick={() => navigate("/menu")}
            className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-medium"
          >
            Browse menu
          </button>

        </div>

      ) : (

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

          {favorites.map((food) => (

            <div
              key={food._id}
              className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm"
            >

              {/* Food image */}

              <div
                className="relative h-36 bg-gray-100 cursor-pointer"
                onClick={() =>
                  navigate(`/food/${food._id}`)
                }
              >

                {food.image ? (
                  <img
                    src={food.image}
                    alt={food.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    🍽️
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(food._id);
                  }}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow text-sm flex items-center justify-center hover:bg-red-50"
                >
                  ❤️
                </button>

              </div>

              {/* Food details */}

              <div className="p-3">

                <p className="font-semibold text-sm text-gray-900 truncate">
                  {food.name}
                </p>

                <p className="text-xs text-gray-400 mb-2">
                  {food.category?.name ?? "Uncategorized"}
                </p>

                <div className="flex items-center justify-between">

                  <span className="font-bold text-gray-900">
                    {formatPrice(food.price)}
                  </span>

                  {food.isAvailable ? (

                    <button
                      onClick={() =>
                        handleAddToCart(food)
                      }
                      disabled={
                        addingId === food._id
                      }
                      className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-3 py-1.5 rounded-lg disabled:opacity-60"
                    >
                      {addingId === food._id
                        ? "…"
                        : "+ Add"}
                    </button>

                  ) : (

                    <span className="text-xs text-red-400">
                      Unavailable
                    </span>

                  )}

                </div>
              </div>
            </div>

          ))}

        </div>

      )}
    </div>
  );
};

export default FavoritesPage;