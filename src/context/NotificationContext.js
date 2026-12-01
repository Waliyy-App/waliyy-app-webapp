import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";
import { useAuthContext } from "./AuthContext";
import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notificationService";
import { normalizeListResponse, normalizeCountResponse } from "../utils/notifications";

const POLL_MS = 20000;
const PAGE_SIZE = 20;

const NotificationContext = createContext({
  category: "all",
  setCategory: async () => {},
  notifications: [],
  unreadCount: 0,
  total: 0,
  hasMore: false,
  loading: false,
  refreshing: false,
  error: null,
  refresh: async () => {},
  loadMore: async () => {},
  markAsRead: async () => {},
  markAllAsRead: async () => {},
  removeNotification: async () => {},
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

export const NotificationProvider = ({ children }) => {
  const { token, isLoggedIn } = useAuthContext();

  const [category, setCategoryState] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const categoryRef = useRef("all");
  const notificationsRef = useRef([]);
  const knownIdsRef = useRef(new Set());
  const initialisedRef = useRef(false);
  const inFlightRef = useRef(false);
  const requestIdRef = useRef(0);

  notificationsRef.current = notifications;

  const mergeUnique = useCallback((current, incoming) => {
    const byId = new Map(current.map((item) => [item.id, item]));
    incoming.forEach((item) => {
      if (item.id) byId.set(item.id, item);
    });
    return Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, []);

  /** Fetch page 1 + authoritative unread count. Safe to call repeatedly. */
  const loadNotifications = useCallback(
    async ({ silent = false, reset = false } = {}) => {
      if (!token || !isLoggedIn) return;
      if (inFlightRef.current && !reset) return;

      const requestId = ++requestIdRef.current;
      inFlightRef.current = true;
      if (silent) setRefreshing(true);
      else setLoading(true);
      if (!silent) setError(null);

      try {
        const [listResult, countResult] = await Promise.allSettled([
          getMyNotifications(token, {
            page: 1,
            limit: PAGE_SIZE,
            category: categoryRef.current,
          }),
          getUnreadNotificationCount(token),
        ]);

        if (listResult.status === "rejected") throw listResult.reason;
        if (requestId !== requestIdRef.current) return;

        const list = normalizeListResponse(listResult.value);
        const count =
          countResult.status === "fulfilled"
            ? normalizeCountResponse(countResult.value)
            : list.unreadCount;

        const base = reset ? [] : notificationsRef.current;
        const merged = mergeUnique(base, list.items);
        notificationsRef.current = merged;

        const fresh =
          !reset && initialisedRef.current
            ? list.items.filter((item) => item.id && !knownIdsRef.current.has(item.id))
            : [];
        list.items.forEach((item) => item.id && knownIdsRef.current.add(item.id));
        initialisedRef.current = true;

        setNotifications(merged);
        setTotal(list.total ?? merged.length);
        setPage(1);
        setHasMore(list.items.length === PAGE_SIZE && merged.length < (list.total || 0));
        setUnreadCount(
          typeof count === "number" ? count : merged.filter((item) => !item.isRead).length
        );
        setError(null);

        if (fresh.length > 0) {
          toast.info(
            `${fresh[0].title}${fresh.length > 1 ? `  •  +${fresh.length - 1} more` : ""}`,
            { autoClose: 4000 }
          );
        }
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        const message = getErrorMessage(err, "Could not load notifications");
        setError(message);
        if (!silent) toast.error(message);
      } finally {
        if (requestId === requestIdRef.current) {
          inFlightRef.current = false;
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [token, isLoggedIn, mergeUnique]
  );

  const refresh = useCallback(
    (options) => loadNotifications(options),
    [loadNotifications]
  );

  const setCategory = useCallback(
    (next) => {
      const value = next || "all";
      if (categoryRef.current === value) return;

      categoryRef.current = value;
      setCategoryState(value);

      knownIdsRef.current = new Set();
      initialisedRef.current = false;
      notificationsRef.current = [];

      setNotifications([]);
      setPage(1);
      setHasMore(false);
      setTotal(0);
      setError(null);

      loadNotifications({ reset: true });
    },
    [loadNotifications]
  );

  const loadMore = useCallback(async () => {
    if (!token || !isLoggedIn || !hasMore || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const list = normalizeListResponse(
        await getMyNotifications(token, {
          page: page + 1,
          limit: PAGE_SIZE,
          category: categoryRef.current,
        })
      );
      const merged = mergeUnique(notificationsRef.current, list.items);
      notificationsRef.current = merged;
      list.items.forEach((item) => item.id && knownIdsRef.current.add(item.id));
      setNotifications(merged);
      setPage((p) => p + 1);
      setHasMore(list.items.length === PAGE_SIZE && merged.length < (list.total || 0));
      setError(null);
    } catch (err) {
      const message = getErrorMessage(err, "Could not load more notifications");
      setError(message);
      toast.error(message);
    } finally {
      inFlightRef.current = false;
    }
  }, [token, isLoggedIn, hasMore, page, mergeUnique]);

  const markAsRead = useCallback(
    async (id) => {
      const target = notificationsRef.current.find((item) => item.id === id);
      if (!target || target.isRead) return;

      const previous = notificationsRef.current;
      setNotifications((items) =>
        items.map((item) =>
          item.id === id ? { ...item, isRead: true, readAt: new Date().toISOString() } : item
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));

      try {
        await markNotificationAsRead(token, id);
      } catch (err) {
        notificationsRef.current = previous;
        setNotifications(previous);
        setUnreadCount((count) => count + 1);
        toast.error(getErrorMessage(err, "Could not update notification"));
      }
    },
    [token]
  );

  const markAllAsRead = useCallback(async () => {
    const previous = notificationsRef.current;
    const previousCount = unreadCount;
    setNotifications((items) =>
      items.map((item) =>
        item.isRead ? item : { ...item, isRead: true, readAt: new Date().toISOString() }
      )
    );
    setUnreadCount(0);

    try {
      await markAllNotificationsAsRead(token);
    } catch (err) {
      notificationsRef.current = previous;
      setNotifications(previous);
      setUnreadCount(previousCount);
      toast.error(getErrorMessage(err, "Could not mark all as read"));
    }
  }, [token, unreadCount]);

  const removeNotification = useCallback(
    async (id) => {
      const previous = notificationsRef.current;
      const target = previous.find((item) => item.id === id);
      if (!target) return;

      setNotifications((items) => items.filter((item) => item.id !== id));
      if (!target.isRead) setUnreadCount((count) => Math.max(0, count - 1));
      setTotal((value) => Math.max(0, value - 1));

      try {
        await deleteNotification(token, id);
      } catch (err) {
        notificationsRef.current = previous;
        setNotifications(previous);
        setTotal((value) => value + 1);
        if (!target.isRead) setUnreadCount((count) => count + 1);
        toast.error(getErrorMessage(err, "Could not delete notification"));
      }
    },
    [token]
  );

  // Polling (chosen delivery method) + immediate resync on foreground/focus.
  useEffect(() => {
    if (!isLoggedIn || !token) {
      categoryRef.current = "all";
      setCategoryState("all");
      knownIdsRef.current = new Set();
      initialisedRef.current = false;
      notificationsRef.current = [];
      setNotifications([]);
      setUnreadCount(0);
      setTotal(0);
      setPage(1);
      setHasMore(false);
      setError(null);
      return undefined;
    }

    loadNotifications();
    const interval = setInterval(() => loadNotifications({ silent: true }), POLL_MS);

    const onFocus = () => loadNotifications({ silent: true });
    const onVisibility = () => {
      if (document.visibilityState === "visible") loadNotifications({ silent: true });
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isLoggedIn, token, loadNotifications]);

  const value = useMemo(
    () => ({
      category,
      setCategory,
      notifications,
      unreadCount,
      total,
      hasMore,
      loading,
      refreshing,
      error,
      refresh,
      loadMore,
      markAsRead,
      markAllAsRead,
      removeNotification,
    }),
    [
      category,
      setCategory,
      notifications,
      unreadCount,
      total,
      hasMore,
      loading,
      refreshing,
      error,
      refresh,
      loadMore,
      markAsRead,
      markAllAsRead,
      removeNotification,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
export default NotificationContext;
