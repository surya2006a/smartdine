import { useState, useEffect } from "react";
import { toast } from "sonner";
import { couponApi } from "../../api/couponApi";
import { formatExpiry } from "../../utils/formatDate";

// ── CouponsPage ───────────────────────────────────────────────────────────────
const CouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    couponApi.getAvailable()
      .then(({ data }) => setCoupons(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success(`Copied "${code}"!`);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Available Coupons
      </h1>

      {coupons.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">🎟️</p>
          <p>No coupons available right now</p>
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map((c) => (
            <div
              key={c._id}
              className={`border-2 border-dashed rounded-xl p-4 ${
                c.used
                  ? "bg-gray-50 border-gray-200 opacity-75"
                  : "bg-white border-orange-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-lg text-orange-500 tracking-wide">
                      {c.code}
                    </span>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        c.used
                          ? "bg-gray-100 text-gray-500"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {c.used ? "Already Used" : "Active"}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-gray-800">
                    {c.discountType === "flat"
                      ? `₹${c.discountValue} off`
                      : `${c.discountValue}% off`}

                    {c.minOrderAmount > 0 && (
                      <span className="text-gray-500 font-normal">
                        {" "}
                        on orders above ₹{c.minOrderAmount}
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-gray-400 mt-0.5">
                    Expires: {formatExpiry(c.expiresAt)}
                  </p>
                </div>

                <button
                  onClick={() => !c.used && copyCode(c.code)}
                  disabled={c.used}
                  className={`text-xs px-4 py-2 rounded-lg font-medium ${
                    c.used
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-orange-500 hover:bg-orange-600 text-white"
                  }`}
                >
                  {c.used ? "Used" : "Copy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CouponsPage;