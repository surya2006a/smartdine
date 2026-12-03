import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { foodApi } from "../../api/foodApi";
import { categoryApi } from "../../api/categoryApi";
import { useCart } from "../../hooks/index";
import { useDebounce } from "../../hooks/useDebounce";
import { formatPrice } from "../../utils/formatCurrency";
import { FOOD_TYPES, FOOD_TYPE_COLORS } from "../../utils/constants";
import { toast } from "sonner";
import AddOnModal from "../../components/menu/AddOnModal";
import { CategoryRow } from "../../components/home/CategoryCard";

const MenuPage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    searchParams.get("category") || ""
  );
  const [foodType, setFoodType] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [addingId, setAddingId] = useState(null);
  const [modalFood, setModalFood] = useState(null);

  const debouncedSearch = useDebounce(search, 400);

  // Load dynamic customer categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await categoryApi.getAll();
        setCategories(data);
      } catch (err) {
        toast.error(
          err.response?.data?.message ??
            "Failed to load categories"
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Keep category ID in URL
  useEffect(() => {
    setSearchParams(
      category ? { category } : {},
      { replace: true }
    );
  }, [category, setSearchParams]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, foodType]);

  // Load foods
  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const params = {
          page,
          limit: 12,

          ...(debouncedSearch && {
            search: debouncedSearch,
          }),

          ...(category && {
            category,
          }),

          ...(foodType && {
            foodType,
          }),
        };

        const { data } =
          await foodApi.getAll(params);

        setFoods(data.foods);
        setTotalPages(data.totalPages);
      } catch {
        toast.error("Failed to load menu");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [
    debouncedSearch,
    category,
    foodType,
    page,
  ]);

  const handleAddToCart = async (
    food,
    addOns = [],
    quantity = 1
  ) => {
    setAddingId(food._id);

    try {
      await addToCart(
        food._id,
        quantity,
        addOns
      );

      toast.success(
        `${food.name} added to cart`
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Failed to add to cart"
      );
    } finally {
      setAddingId(null);
      setModalFood(null);
    }
  };

  const handleAddClick = (food) => {
    if (food.addOns?.length > 0) {
      setModalFood(food);
    } else {
      handleAddToCart(food);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Our Menu
      </h1>

      {/* Dynamic category cards */}

      {!categoriesLoading &&
        categories.length > 0 && (
          <div className="mb-6">
            <CategoryRow
              categories={categories}
              activeCategory={category}
              onSelect={(id) =>
                setCategory(id || "")
              }
            />
          </div>
        )}

      {/* Filters */}

      <div className="flex flex-wrap gap-3 mb-6">

        {/* Search */}

        <input
          type="text"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          placeholder="Search dishes…"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 w-52"
        />

        {/* Category */}

        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value)
          }
          disabled={categoriesLoading}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-50"
        >
          <option value="">
            All categories
          </option>

          {categories.map((category) => (
            <option
              key={category._id}
              value={category._id}
            >
              {category.name}
            </option>
          ))}
        </select>

        {/* Food Type */}

        <select
          value={foodType}
          onChange={(e) =>
            setFoodType(e.target.value)
          }
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        >
          <option value="">
            All types
          </option>

          {FOOD_TYPES.map((type) => (
            <option
              key={type}
              value={type}
            >
              {type}
            </option>
          ))}
        </select>

        {/* Clear */}

        {(search ||
          category ||
          foodType) && (
          <button
            onClick={() => {
              setSearch("");
              setCategory("");
              setFoodType("");
            }}
            className="text-sm text-orange-500 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Foods */}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

          {Array(8)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="bg-gray-100 rounded-xl h-64 animate-pulse"
              />
            ))}

        </div>
      ) : foods.length === 0 ? (

        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">
            🍽️
          </p>

          <p>No dishes found</p>
        </div>

      ) : (

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

          {foods.map((food) => (

            <div
              key={food._id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition overflow-hidden"
            >

              {/* Food image */}

              <div
                className="h-36 bg-gray-100 cursor-pointer overflow-hidden"
                onClick={() =>
                  navigate(
                    `/food/${food._id}`
                  )
                }
              >

                {food.image ? (
                  <img
                    src={food.image}
                    alt={food.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    🍽️
                  </div>
                )}

              </div>

              <div className="p-3">

                <div className="flex items-center gap-1.5 mb-1">

                  <span
                    className={`text-[10px] border rounded px-1 font-medium ${
                      FOOD_TYPE_COLORS[
                        food.foodType
                      ] ?? ""
                    }`}
                  >
                    {food.foodType ===
                    "Non-Veg"
                      ? "🔴"
                      : food.foodType ===
                          "Egg"
                        ? "🟡"
                        : "🟢"}
                  </span>

                  <span className="text-xs text-gray-500 truncate">
                    {food.category?.name ??
                      "Uncategorized"}
                  </span>

                </div>

                <h3
                  className="font-semibold text-gray-900 text-sm mb-1 cursor-pointer hover:text-orange-500 truncate"
                  onClick={() =>
                    navigate(
                      `/food/${food._id}`
                    )
                  }
                >
                  {food.name}
                </h3>

                <div className="flex items-center justify-between mt-2">

                  <span className="font-bold text-gray-900">
                    {formatPrice(
                      food.price
                    )}
                  </span>

                  {food.isAvailable ? (

                    <button
                      onClick={() =>
                        handleAddClick(food)
                      }
                      disabled={
                        addingId === food._id
                      }
                      className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-3 py-1.5 rounded-lg disabled:opacity-60 transition"
                    >
                      {addingId ===
                      food._id
                        ? "Adding…"
                        : "+ Add"}
                    </button>

                  ) : (

                    <span className="text-xs text-red-400 font-medium">
                      Unavailable
                    </span>

                  )}

                </div>
              </div>
            </div>
          ))}

        </div>
      )}

      {/* Pagination */}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">

          <button
            onClick={() =>
              setPage((p) =>
                Math.max(1, p - 1)
              )
            }
            disabled={page === 1}
            className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
          >
            Previous
          </button>

          <span className="px-4 py-2 text-sm text-gray-600">
            Page {page} of{" "}
            {totalPages}
          </span>

          <button
            onClick={() =>
              setPage((p) =>
                Math.min(
                  totalPages,
                  p + 1
                )
              )
            }
            disabled={
              page === totalPages
            }
            className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>

        </div>
      )}

      {/* Add-on Modal */}

      {modalFood && (
        <AddOnModal
          food={modalFood}
          onClose={() =>
            setModalFood(null)
          }
          onAdd={(
            selectedAddOns,
            quantity
          ) =>
            handleAddToCart(
              modalFood,
              selectedAddOns,
              quantity
            )
          }
        />
      )}

    </div>
  );
};

export default MenuPage;