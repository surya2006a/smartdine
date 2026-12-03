import { useState, useEffect } from "react";
import { toast } from "sonner";
import { foodApi } from "../../api/foodApi";
import { formatPrice } from "../../utils/formatCurrency";
import FoodFormPage from "./FoodFormPage";

const FoodManagementPage = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  const load = async (p = page, s = search) => {
    setLoading(true);

    try {
      const { data } = await foodApi.getAll({
        page: p,
        limit: 10,
        ...(s && { search: s }),
      });

      setFoods(data.foods);
      setTotalPages(data.totalPages);
    } catch {
      toast.error("Failed to load foods");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  // ─────────────────────────────────────────────
  // Search
  // ─────────────────────────────────────────────

  const handleSearch = (e) => {
    e.preventDefault();

    setPage(1);
    load(1, search);
  };

  // ─────────────────────────────────────────────
  // Add food drawer
  // ─────────────────────────────────────────────

  const handleAddFood = () => {
    setEditingFood(null);
    setDrawerOpen(true);
  };

  // ─────────────────────────────────────────────
  // Edit food drawer
  // ─────────────────────────────────────────────

  const handleEditFood = (food) => {
    setEditingFood(food);
    setDrawerOpen(true);
  };

  // ─────────────────────────────────────────────
  // Close drawer
  // ─────────────────────────────────────────────

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingFood(null);
  };

  // ─────────────────────────────────────────────
  // Food saved
  // ─────────────────────────────────────────────

  const handleFoodSaved = async () => {
    await load();
  };

  // ─────────────────────────────────────────────
  // Delete
  // ─────────────────────────────────────────────

  const handleDelete = async (food) => {
    if (!confirm(`Delete "${food.name}"?`)) {
      return;
    }

    setDeletingId(food._id);

    try {
      await foodApi.delete(food._id);

      toast.success("Food deleted");

      await load();
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Delete failed"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="p-6">

        {/* Header */}

        <div className="flex items-center justify-between mb-6">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Foods
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage the food items in your menu.
            </p>
          </div>

          <button
            onClick={handleAddFood}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Add food
          </button>

        </div>

        {/* Search */}

        <form
          onSubmit={handleSearch}
          className="flex gap-2 mb-5"
        >

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search foods…"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />

          <button
            type="submit"
            className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg text-sm"
          >
            Search
          </button>

        </form>

        {/* Food list */}

        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">

          {loading ? (

            <div className="p-8 text-center text-gray-400">
              Loading…
            </div>

          ) : foods.length === 0 ? (

            <div className="p-12 text-center">

              <div className="text-4xl mb-3">
                🍽️
              </div>

              <p className="font-medium text-gray-700">
                No foods found
              </p>

              <p className="text-sm text-gray-400 mt-1">
                Add your first food item.
              </p>

              <button
                onClick={handleAddFood}
                className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                + Add food
              </button>

            </div>

          ) : (

            <div className="divide-y divide-gray-50">

              {foods.map((food) => (

                <div
                  key={food._id}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition"
                >

                  {/* Image */}

                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">

                    {food.image ? (

                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-full h-full object-cover"
                      />

                    ) : (

                      <span className="flex items-center justify-center h-full text-2xl">
                        🍽️
                      </span>

                    )}

                  </div>

                  {/* Information */}

                  <div className="flex-1 min-w-0">

                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {food.name}
                    </p>

                    <p className="text-xs text-gray-400">
                      {food.category?.name ??
                        "No category"}
                      {" · "}
                      {food.foodType}
                    </p>

                  </div>

                  {/* Price */}

                  <p className="text-sm font-bold text-gray-900 shrink-0">
                    {formatPrice(food.price)}
                  </p>

                  {/* Availability */}

                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      food.isAvailable
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {food.isAvailable
                      ? "Active"
                      : "Hidden"}
                  </span>

                  {/* Actions */}

                  <div className="flex gap-3 shrink-0">

                    <button
                      onClick={() =>
                        handleEditFood(food)
                      }
                      className="text-xs text-blue-500 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(food)
                      }
                      disabled={
                        deletingId === food._id
                      }
                      className="text-xs text-red-500 hover:underline disabled:opacity-50"
                    >
                      {deletingId === food._id
                        ? "…"
                        : "Delete"}
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

        {/* Pagination */}

        {totalPages > 1 && (

          <div className="flex justify-center gap-2 mt-5">

            <button
              onClick={() =>
                setPage((p) =>
                  Math.max(1, p - 1)
                )
              }
              disabled={page === 1}
              className="px-3 py-1.5 border rounded-lg text-sm disabled:opacity-40"
            >
              Prev
            </button>

            <span className="px-3 py-1.5 text-sm text-gray-500">
              Page {page} / {totalPages}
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
              className="px-3 py-1.5 border rounded-lg text-sm disabled:opacity-40"
            >
              Next
            </button>

          </div>

        )}

      </div>

      {/* Add / Edit Food Drawer */}

      <FoodFormPage
        open={drawerOpen}
        food={editingFood}
        onClose={handleCloseDrawer}
        onSaved={handleFoodSaved}
      />
    </>
  );
};

export default FoodManagementPage;