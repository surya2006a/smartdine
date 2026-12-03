import { useState, useEffect } from "react";
import { loyaltyApi } from "../../api/loyaltyApi";
import { useAuth } from "../../hooks/index";
import { formatDateTime } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatCurrency";

const LoyaltyPage = () => {
  const { user }                       = useAuth();
  const [history, setHistory]          = useState([]);
  const [loading, setLoading]          = useState(true);

  useEffect(() => {
    loyaltyApi.getHistory()
      .then(({ data }) => setHistory(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Points shown from AuthContext (always fresh after login/update)
  const balance = user?.loyaltyPoints ?? 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Loyalty points</h1>

      {/* Balance card */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-400 rounded-2xl p-6 text-white mb-8">
        <p className="text-sm opacity-80 mb-1">Your balance</p>
        <p className="text-5xl font-bold mb-1">{balance}</p>
        <p className="text-sm opacity-80">points ≈ {formatPrice(balance)} redeemable</p>
        <div className="mt-4 pt-4 border-t border-white/20 text-xs opacity-80 space-y-1">
          <p>🏆 Earn 1 pt for every ₹10 spent (on delivered orders)</p>
          <p>💸 Redeem up to 30% of your order total (1 pt = ₹1)</p>
        </div>
      </div>

      {/* Transaction history */}
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction history</h2>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">🏅</p>
          <p>No transactions yet. Place an order to earn points!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map((tx) => (
            <div key={tx._id} className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">{tx.description || (tx.type === "earned" ? "Points earned" : "Points redeemed")}</p>
                {tx.order && (
                  <p className="text-xs text-gray-400">
                    Order — {formatDateTime(tx.createdAt)}
                  </p>
                )}
                <p className="text-xs text-gray-400">Balance after: {tx.balanceAfter} pts</p>
              </div>
              <span
                className={`text-sm font-bold ${
                  tx.type === "earned" ? "text-green-600" : "text-red-500"
                }`}
              >
                {tx.type === "earned" ? "+" : "−"}{tx.points} pts
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LoyaltyPage;
