import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ownerApi } from "../../api/ownerApi";
import { formatPrice } from "../../utils/formatCurrency";

const PIE_COLORS = {
  Pending: "#FBBF24",
  Preparing: "#60A5FA",
  "Out For Delivery": "#FB923C",
  Delivered: "#34D399",
  Cancelled: "#F87171",
};

const toDateStr = (d) => d.toISOString().split("T")[0];

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(() => {
    const saved = localStorage.getItem("analyticsData");
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(false);

  const [startDate, setStartDate] = useState(() => {
    const saved = localStorage.getItem("analyticsStartDate");

    if (saved) return saved;

    const d = new Date();
    d.setDate(d.getDate() - 30);

    return toDateStr(d);
  });

  const [endDate, setEndDate] = useState(() => {
    const saved = localStorage.getItem("analyticsEndDate");

    if (saved) return saved;

    return toDateStr(new Date());
  });

  const load = async () => {
    setLoading(true);

    try {
      const { data } = await ownerApi.getAnalytics(
        startDate,
        endDate
      );

      setAnalytics(data);

      localStorage.setItem(
        "analyticsData",
        JSON.stringify(data)
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Failed to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "analyticsStartDate",
      startDate
    );

    localStorage.setItem(
      "analyticsEndDate",
      endDate
    );
  }, [startDate, endDate]);

  const pieData = analytics
    ? Object.entries(analytics.statusBreakdown)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({
          name,
          value,
        }))
    : [];

  const barData =
    analytics?.topSellingFoods?.map((f) => ({
      name:
        f.name.length > 12
          ? f.name.slice(0, 12) + "…"
          : f.name,
      qty: f.totalQuantity,
      rev: f.totalRevenue,
    })) ?? [];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Analytics
      </h1>

      <div className="flex gap-3 mb-6 flex-wrap items-end">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            From
          </label>

          <input
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            To
          </label>

          <input
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          {loading ? "Loading…" : "Apply"}
        </button>
      </div>

      {loading && (
        <div className="text-gray-400 py-8 text-center">
          Loading analytics…
        </div>
      )}

      {analytics && !loading && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: "Revenue",
                value: formatPrice(
                  analytics.totalRevenue
                ),
                icon: "💰",
              },
              {
                label: "Orders",
                value: analytics.totalOrders,
                icon: "📦",
              },
              {
                label: "Customers",
                value: analytics.totalCustomers,
                icon: "👥",
              },
              {
                label: "Delivered",
                value:
                  analytics.statusBreakdown
                    .Delivered,
                icon: "✅",
              },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm"
              >
                <p className="text-2xl mb-1">
                  {k.icon}
                </p>

                <p className="text-2xl font-bold text-gray-900">
                  {k.value}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  {k.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">
                Order status breakdown
              </h3>

              {pieData.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">
                  No data
                </p>
              ) : (
                <ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            PIE_COLORS[
                              entry.name
                            ] ?? "#D1D5DB"
                          }
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">
                Top 5 selling foods
              </h3>

              {barData.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">
                  No data
                </p>
              ) : (
                <ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <BarChart
                    data={barData}
                    margin={{ left: -20 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="qty"
                      name="Qty sold"
                      fill="#f97316"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;