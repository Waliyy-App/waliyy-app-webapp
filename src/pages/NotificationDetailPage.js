import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CampaignIcon from "@mui/icons-material/Campaign";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { useAuthContext } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import {
  getMyNotification,
  markNotificationAsRead,
} from "../services/notificationService";
import {
  CATEGORY_META,
  formatNotificationTime,
  getNotificationStatus,
  normalizeNotification,
} from "../utils/notifications";

const unwrapNotification = (response) => {
  const envelope = response?.data ?? response;
  return envelope?.data ?? envelope;
};

const NotificationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthContext();
  const { notifications, markAsRead, refresh } = useNotifications();
  const storedNotification = useMemo(
    () => notifications.find((item) => item.id === id) || null,
    [notifications, id]
  );
  const [fetchedNotification, setFetchedNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const markedIdsRef = useRef(new Set());
  const notification = storedNotification || fetchedNotification;

  useEffect(() => {
    if (storedNotification) {
      setLoading(false);
      setError("");
      return undefined;
    }
    if (!token || !id) return undefined;

    let active = true;
    setLoading(true);
    getMyNotification(token, id)
      .then((response) => {
        if (!active) return;
        const normalized = normalizeNotification(unwrapNotification(response));
        if (!normalized.id) throw new Error("Notification unavailable");
        setFetchedNotification(normalized);
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError?.response?.data?.message || "This notification is unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [storedNotification, token, id]);

  useEffect(() => {
    if (!notification || notification.isRead || markedIdsRef.current.has(notification.id)) return;
    markedIdsRef.current.add(notification.id);
    if (storedNotification) {
      markAsRead(notification.id);
      return;
    }
    if (!token) return;
    markNotificationAsRead(token, notification.id)
      .then(() => refresh({ silent: true }))
      .catch(() => {});
  }, [notification, storedNotification, markAsRead, token, refresh]);

  const meta = CATEGORY_META[notification?.category] || CATEGORY_META.account;

  return (
    <div className="min-h-screen bg-[#FAF7FD] px-4 py-8 sm:px-8">
      <main className="mx-auto w-full max-w-3xl">
        <button
          type="button"
          onClick={() => navigate("/notifications")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#5D3C76] hover:text-[#2D133A]"
        >
          <ArrowBackIcon fontSize="small" /> Notifications
        </button>

        {loading ? (
          <div className="rounded-xl border border-[#ECE7F3] bg-white p-8 text-sm text-gray-500">
            Loading notification…
          </div>
        ) : notification ? (
          <article className="rounded-xl border border-[#ECE7F3] bg-white p-5 shadow-sm sm:p-8">
            <div className="flex items-start gap-3">
              <span
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: meta.background, color: meta.color }}
              >
                {notification.category === "admin" ? (
                  <CampaignIcon />
                ) : (
                  <NotificationsNoneIcon />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase text-[#6E4C89]">{meta.label}</p>
                {notification.category === "admin" && (
                  <p className="mt-1 text-sm text-gray-600">
                    From {notification.actor?.displayId || "Waliyy Admin"}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  {formatNotificationTime(notification.createdAt)} · {getNotificationStatus(notification)}
                </p>
              </div>
            </div>
            <h1 className="mt-6 break-words text-2xl font-extrabold leading-tight text-[#2D133A]">
              {notification.title}
            </h1>
            <p className="mt-4 whitespace-pre-wrap break-words text-base leading-7 text-gray-700">
              {notification.message || "There is no further detail for this notification."}
            </p>
          </article>
        ) : (
          <div className="rounded-xl border border-[#ECE7F3] bg-white p-8 text-center">
            <p className="font-bold text-[#2D133A]">Notification unavailable</p>
            <p className="mt-2 text-sm text-gray-500">{error || "This message may have been removed."}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default NotificationDetailPage;