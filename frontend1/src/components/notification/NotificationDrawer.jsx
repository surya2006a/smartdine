import { Link } from "react-router-dom";
import { useNotifications } from "../../hooks/index";
import { timeAgo } from "../../utils/formatDate";

const TYPE_ICONS = {
  "Placed":           "📋",
  "Preparing":        "👨‍🍳",
  "Out For Delivery": "🛵",
  "Delivered":        "✅",
  "Cancelled":        "❌",
};

const NotificationDrawer = () => {
  const {
    drawerOpen,
    setDrawerOpen,
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    deleteNotification,
  } = useNotifications();

  if (!drawerOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40"
        onClick={() => setDrawerOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="font-semibold text-gray-900">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </h2>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs text-orange-500 hover:underline">
                All read
              </button>
            )}
            <button
              onClick={() => setDrawerOpen(false)}
              className="text-gray-400 hover:text-gray-600 text-xl leading-none"
            >
              ✕
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-3xl mb-2">🔔</p>
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50
                  ${n.isRead ? "" : "bg-orange-50"}`}
              >
                <span className="text-xl mt-0.5 shrink-0">{TYPE_ICONS[n.type] ?? "🔔"}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${n.isRead ? "text-gray-600" : "text-gray-900 font-medium"}`}>
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.createdAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {!n.isRead && (
                    <button
                      onClick={() => markRead(n._id)}
                      className="text-[10px] text-orange-500 hover:underline"
                    >
                      Read
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(n._id)}
                    className="text-[10px] text-gray-300 hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t">
          <Link
            to="/notifications"
            onClick={() => setDrawerOpen(false)}
            className="block text-center text-sm text-orange-500 hover:underline font-medium"
          >
            View all notifications →
          </Link>
        </div>
      </div>
    </>
  );
};

export default NotificationDrawer;
