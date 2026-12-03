// ── HomePage ──────────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { settingsApi } from "../../api/settingsApi";
import { foodApi } from "../../api/foodApi";
import { orderApi } from "../../api/orderApi";
import { categoryApi } from "../../api/categoryApi";
import { useAuth } from "../../hooks/index";
import HeroBanner from "../../components/home/HeroBanner";
import { CategoryRow } from "../../components/home/CategoryCard";
import RecommendedSection from "../../components/home/RecommendedSection";

const RECOMMENDATION_LIMIT = 4;

const shuffle = (arr) =>
  [...arr].sort(() => Math.random() - 0.5);

export const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [settings, setSettings] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [categories, setCategories] = useState([]);

  // ── Load restaurant settings ────────────────────────────────────────────────
  useEffect(() => {
    settingsApi
      .getSettings()
      .then((s) => setSettings(s.data))
      .catch(() => {});
  }, []);

  // ── Load dynamic categories ─────────────────────────────────────────────────
  useEffect(() => {
    categoryApi
      .getAll()
      .then(({ data }) => {
        setCategories(data);
      })
      .catch(() => {
        setCategories([]);
      });
  }, []);

  // ── Recommendations ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) {
      foodApi
        .getAll({
          limit: 12,
          page: 1,
        })
        .then(({ data }) => {
          setRecommendations(
            shuffle(data.foods).slice(
              0,
              RECOMMENDATION_LIMIT
            )
          );
        })
        .catch(() => {});

      return;
    }

    orderApi
      .getMyOrders()
      .then(({ data: orders }) => {
        const mostRecent =
          orders?.[0] ?? null;

        setLastOrder(mostRecent);

        const category =
          mostRecent?.items?.[0]?.food?.category;

        // category may be populated or just an ObjectId
        const categoryId =
          typeof category === "object"
            ? category?._id
            : category;

        const params = categoryId
          ? {
              category: categoryId,
              limit: 12,
              page: 1,
            }
          : {
              limit: 12,
              page: 1,
            };

        return foodApi.getAll(params);
      })
      .then(({ data }) => {
        setRecommendations(
          shuffle(data.foods).slice(
            0,
            RECOMMENDATION_LIMIT
          )
        );
      })
      .catch(() => {
        foodApi
          .getAll({
            limit: 12,
            page: 1,
          })
          .then(({ data }) => {
            setRecommendations(
              shuffle(data.foods).slice(
                0,
                RECOMMENDATION_LIMIT
              )
            );
          })
          .catch(() => {});
      });
  }, [user]);

  const handleViewOrder = () => {
    if (lastOrder) {
      navigate(
        `/orders/${lastOrder._id}`,
        {
          state: {
            order: lastOrder,
          },
        }
      );
    }
  };

  return (
    <div className="relative max-w-5xl mx-auto px-4 py-8">

      {/* Restaurant closed banner */}

      {settings &&
        !settings.isOpen && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 text-center text-red-700">
            ⚠️ We're currently closed.{" "}

            {settings.closureReason && (
              <span>
                ({settings.closureReason})
              </span>
            )}
          </div>
        )}

      {/* Hero */}

      <HeroBanner
        greeting={
          user
            ? `Hey ${user.name.split(" ")[0]}! 👋`
            : "Hungry?"
        }
        subtitle={`${
          settings?.restaurantName ??
          "Our Restaurant"
        } — order online, pick up or get it delivered`}
        prepTime={
          settings?.defaultPrepTime
        }
        deliveryTime={
          settings?.defaultDeliveryTime
        }
        deliveryEnabled={
          settings?.deliveryEnabled
        }
        onBrowseMenu={() =>
          navigate("/menu")
        }
      />

      {/* Dynamic Categories */}

      {categories.length > 0 && (
        <div className="mb-10">

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Browse by category
          </h2>

          <CategoryRow
            categories={categories}
          />

        </div>
      )}

      {/* Recommendations */}

      <RecommendedSection
        lastOrder={lastOrder}
        recommendations={
          recommendations
        }
        onViewOrder={
          handleViewOrder
        }
        onSelectFood={(food) =>
          navigate(
            `/food/${food._id}`
          )
        }
      />

    </div>
  );
};

export default HomePage;