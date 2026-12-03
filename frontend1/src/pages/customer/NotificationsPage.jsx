import { useEffect } from "react";
import { useNotifications } from "../../hooks/index";
import { timeAgo } from "../../utils/formatDate";

const TYPE_ICONS = {
  "Placed":           "📋",
  "Preparing":        "👨‍🍳",
  "Out For Delivery": "🛵",
  "Delivered":        "✅",
  "Cancelled":        "❌",
};

const NotificationsPage = () => {
  const {
    notifications,
    fetchNotifications,
    markRead,
    markAllRead,
    deleteNotification,
    unreadCount,
  } = useNotifications();

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Notifications
          {unreadCount > 0 && (
            <span className="ml-2 text-sm bg-red-500 text-white px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </h1>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-sm text-orange-500 hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">🔔</p>
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex items-start gap-3 p-4 rounded-xl border transition
                ${n.isRead ? "bg-white border-gray-100" : "bg-orange-50 border-orange-200"}`}
            >
              <span className="text-2xl mt-0.5">{TYPE_ICONS[n.type] ?? "🔔"}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.isRead ? "text-gray-600" : "text-gray-900 font-medium"}`}>
                  {n.message}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.createdAt)}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {!n.isRead && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="text-xs text-orange-500 hover:underline"
                  >
                    Mark read
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(n._id)}
                  className="text-xs text-gray-400 hover:text-red-500"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
