import api from "./axiosInstance";

// All routes are customerOnly
// ⚠️ mark-read operations use PUT (not PATCH)

// Notification object:
// { _id, user, order, message, type, isRead, emailSent, createdAt, updatedAt }
// type: "Placed" | "Preparing" | "Out For Delivery" | "Delivered" | "Cancelled"

// getUnreadCount → { unreadCount: number }   ← field is "unreadCount" (not "count")
// getAll → Notification[] (latest 50, sorted createdAt desc)
// markRead → updated Notification
// markAllRead → { message }
// delete → { message }

export const notificationApi = {
  getAll: () =>
    api.get("/notifications"),
  // Returns max 50, newest first

  getUnreadCount: () =>
    api.get("/notifications/unread-count"),
  // → { unreadCount: number }

  markRead: (id) =>
    api.put(`/notifications/${id}/read`),
  // PUT (not PATCH) → updated notification

  markAllRead: () =>
    api.put("/notifications/mark-all-read"),
  // PUT (not PATCH) → { message }

  delete: (id) =>
    api.delete(`/notifications/${id}`),
  // → { message }
};
