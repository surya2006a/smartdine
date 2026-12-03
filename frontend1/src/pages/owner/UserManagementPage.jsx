import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ownerApi } from "../../api/ownerApi";
import { formatPrice } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

const UserManagementPage = () => {
  // getAllUsers returns User[] with extra { totalOrders, totalSpend }
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    ownerApi.getAllUsers()
      .then(({ data }) => setUsers(data))
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? users.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      )
    : users;

  if (loading) return <div className="p-8 text-gray-400">Loading…</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Users</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm mb-5 w-72 focus:outline-none focus:ring-2 focus:ring-orange-400"
      />

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {filtered.map((user) => (
            <div key={user._id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-9 h-9 rounded-full bg-orange-100 overflow-hidden shrink-0 flex items-center justify-center font-bold text-orange-500">
                {user.profilePicture
                  ? <img src={user.profilePicture} alt="" className="w-full h-full object-cover" />
                  : user.name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-400">{user.email} · {user.phone}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-500">{user.totalOrders} orders · {formatPrice(user.totalSpend)}</p>
                <p className="text-xs text-purple-500">💜 {user.loyaltyPoints} pts</p>
                <p className="text-xs text-gray-400">Joined {formatDate(user.createdAt)}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${user.isVerified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                {user.isVerified ? "Verified" : "Unverified"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">{filtered.length} users</p>
    </div>
  );
};

export default UserManagementPage;
