import { createContext, useState, useEffect, useCallback, useContext, useRef } from "react";
import { notificationApi } from "../api/notificationApi";
import { AuthContext } from "./AuthContext";
import { SocketContext } from "./SocketContext";
import { NOTIFICATION_POLL_MS } from "../utils/constants";
import { socketLog } from "../utils/socketLogger";

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const { subscribe } = useContext(SocketContext);

  // ⚠️ unreadCount field from backend is "unreadCount" (not "count")
  const [unreadCount, setUnreadCount]       = useState(0);
  const [notifications, setNotifications]   = useState([]);
  const [drawerOpen, setDrawerOpen]         = useState(false);
  const [hasFetched, setHasFetched]         = useState(false);

  const drawerOpenRef = useRef(drawerOpen);
  useEffect(() => {
    drawerOpenRef.current = drawerOpen;
  }, [drawerOpen]);

  // ── Poll unread count every 30s ────────────────────────────────────────────
  const fetchUnreadCount = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await notificationApi.getUnreadCount();
      setUnreadCount(data.unreadCount); // ⚠️ field is "unreadCount"
    } catch {
      // silently fail — don't disrupt UI for polling errors
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      setNotifications([]);
      setHasFetched(false);
      return;
    }

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, NOTIFICATION_POLL_MS);

    // Also refetch when tab becomes visible
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchUnreadCount();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user, fetchUnreadCount]);

  // ── Live notification via Socket.IO (polling remains as fallback) ─────────
  useEffect(() => {
    if (!user || user.role !== "customer" || !subscribe) return;

    const handleNewNotification = (notification) => {
      socketLog("Notification Event", notification);

      setUnreadCount((c) => c + 1);

      if (drawerOpenRef.current) {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === notification._id)) return prev;
          return [notification, ...prev];
        });
      }
    };

    return subscribe("new_notification", handleNewNotification);
  }, [user, subscribe]);

  // ── Fetch full list (lazy — only on first drawer open) ────────────────────
  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await notificationApi.getAll();
      setNotifications(data);
      setHasFetched(true);
    } catch {
      // ignore
    }
  }, [user]);

  const openDrawer = () => {
    setDrawerOpen(true);
    if (!hasFetched) fetchNotifications();
  };

  // ── PUT /notifications/:id/read ────────────────────────────────────────────
  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id); // PUT, not PATCH
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  // ── PUT /notifications/mark-all-read ──────────────────────────────────────
  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead(); // PUT, not PATCH
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  // ── DELETE /notifications/:id ──────────────────────────────────────────────
  const deleteNotification = async (id) => {
    try {
      await notificationApi.delete(id);
      const removed = notifications.find((n) => n._id === id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (removed && !removed.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // ignore
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        notifications,
        drawerOpen,
        hasFetched,
        openDrawer,
        setDrawerOpen,
        markRead,
        markAllRead,
        deleteNotification,
        fetchNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
