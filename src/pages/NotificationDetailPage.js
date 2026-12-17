import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CampaignIcon from "@mui/icons-material/Campaign";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FavoriteIcon from "@mui/icons-material/Favorite";
import InfoIcon from "@mui/icons-material/Info";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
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
  getNotificationTarget,
  normalizeNotification,
} from "../utils/notifications";

const unwrapNotification = (response) => {
  const envelope = response?.data ?? response;
  return envelope?.data ?? envelope;
};

const ICONS = {
  campaign: CampaignIcon,
  favorite: FavoriteIcon,
  people: PeopleIcon,
  info: InfoIcon,
  person: PersonIcon,
};

const isRealId = (id) => /^[0-9a-f]{24}$/i.test(String(id || ""));

const NotificationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuthContext();
  const { notifications, markAsRead, refresh, removeNotification } = useNotifications();
  const passedNotification = location.state?.notification || null;

  const storedNotification = useMemo(() => {
    if (id) return notifications.find((item) => item.id === id) || null;
    if (passedNotification?.id) {
      return notifications.find((item) => item.id === passedNotification.id) || null;
    }
    return null;
  }, [notifications, id, passedNotification]);

  const [fetchedNotification, setFetchedNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const markedIdsRef = useRef(new Set());

  const notification = useMemo(() => {
    if (storedNotification) return storedNotification;
    if (fetchedNotification) return fetchedNotification;
    if (passedNotification && (!id || passedNotification.id === id)) return passedNotification;
    return null;
  }, [storedNotification, fetchedNotification, passedNotification, id]);

  useEffect(() => {
    if (storedNotification) {
      setLoading(false);
      setError("");
      return undefined;
    }
    if (!token || !id || !isRealId(id)) {
      setLoading(false);
      return undefined;
    }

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
    if (!token || !isRealId(notification.id)) return;
    markNotificationAsRead(token, notification.id)
      .then(() => refresh({ silent: true }))
      .catch(() => {});
  }, [notification, storedNotification, markAsRead, token, refresh]);

  const target = useMemo(
    () => (notification ? getNotificationTarget(notification) : { type: "detail" }),
    [notification]
  );

  const profileId =
    notification?.data?.profileId ||
    notification?.data?.childId ||
    notification?.actor?.id ||
    null;

  const isClosedNotification = useMemo(() => {
    if (!notification) return false;
    const action = String(notification?.data?.action || "").toLowerCase();
    const status = String(notification?.data?.status || "").toLowerCase();
    const title = String(notification?.title || "").toLowerCase();
    const message = String(notification?.message || "").toLowerCase();
    return (
      ["withdrawn", "cancelled", "canceled", "declined"].includes(status) ||
      action === "unliked" ||
      (action === "viewlikes" &&
        (title.includes("withdrawn") ||
          title.includes("cancelled") ||
          title.includes("canceled") ||
          message.includes("withdrew their like") ||
          message.includes("withdrew your like"))) ||
      (notification.category === "like" &&
        (title.includes("withdrawn") || title.includes("cancelled") || title.includes("canceled")))
    );
  }, [notification]);

  const actions = useMemo(() => {
    if (!notification) return [];
    const list = [];

    if (target.type === "profileSetup") {
      list.push({
        key: "profileSetup",
        label: "Complete profile",
        icon: "person",
        onClick: () => navigate("/get-started"),
        variant: "primary",
      });
      return list;
    }

    if (target.type === "tab" && target.tab === "likes") {
      list.push({
        key: "likes",
        label: "View Likes",
        icon: "favorite",
        onClick: () => navigate("/likes"),
        variant: "primary",
      });
    } else if (target.type === "tab" && target.tab === "match") {
      list.push({
        key: "matches",
        label: "View Matches",
        icon: "people",
        onClick: () => navigate("/match"),
        variant: "primary",
      });
    } else if (target.type === "profile") {
      list.push({
        key: "profile",
        label: "View profile",
        icon: "person",
        onClick: () => navigate(`/recommended/${profileId}`, { state: { from: "notification" } }),
        variant: "primary",
      });
    }

    if (profileId && !isClosedNotification && !list.some((action) => action.key === "profile")) {
      list.push({
        key: "profile",
        label: "View profile",
        icon: "person",
        onClick: () => navigate(`/recommended/${profileId}`, { state: { from: "notification" } }),
        variant: "secondary",
      });
    }

    if (list.length === 0 && notification.category === "admin") {
      list.push({
        key: "history",
        label: "All notifications",
        icon: "info",
        onClick: () => navigate("/notifications"),
        variant: "secondary",
      });
    }

    return list;
  }, [notification, target, profileId, isClosedNotification, navigate]);

  const handleDelete = async () => {
    if (!notification) return;
    if (typeof window !== "undefined" && !window.confirm("Delete this notification?")) return;
    if (isRealId(notification.id)) {
      await removeNotification(notification.id);
    }
    navigate("/notifications");
  };

  const meta = CATEGORY_META[notification?.category] || CATEGORY_META.account;
  const MetaIcon = ICONS[meta.icon] || NotificationsNoneIcon;

  return (
    <div className="min-h-screen bg-[#FAF7FD] px-4 py-8 sm:px-8">
      <main className="mx-auto w-full max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#5D3C76] hover:text-[#2D133A]"
          >
            <ArrowBackIcon fontSize="small" /> Notifications
          </button>
          {notification ? (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-100"
              aria-label="Delete notification"
            >
              <DeleteOutlineIcon fontSize="small" /> Delete
            </button>
          ) : null}
        </div>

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
                <MetaIcon />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase text-[#6E4C89]">{meta.label}</p>
                {notification.category === "admin" && (
                  <p className="mt-1 text-sm text-gray-600">
                    From {notification.actor?.displayId || "WaliyyApp Official"}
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

            {isClosedNotification ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                This like or match has been withdrawn, cancelled or declined. The profile is no
                longer available from this notification.
              </div>
            ) : null}

            {actions.length > 0 && (
              <div className="mt-6 flex flex-col gap-3">
                {actions.map((action) => {
                  const ActionIcon = ICONS[action.icon] || InfoIcon;
                  const primary = action.variant === "primary";
                  return (
                    <button
                      key={action.key}
                      type="button"
                      onClick={action.onClick}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                        primary
                          ? "bg-[#2D133A] text-white hover:bg-[#432152]"
                          : "border border-[#d8c9f3] bg-white text-[#2D133A] hover:bg-purple-50"
                      }`}
                    >
                      <ActionIcon sx={{ fontSize: 18 }} />
                      {action.label}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate("/notifications")}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#2D133A]"
            >
              <NotificationsNoneIcon sx={{ fontSize: 16 }} />
              View notification history
            </button>
          </article>
        ) : (
          <div className="rounded-xl border border-[#ECE7F3] bg-white p-8 text-center">
            <p className="font-bold text-[#2D133A]">Notification unavailable</p>
            <p className="mt-2 text-sm text-gray-500">{error || "This message may have been removed."}</p>
            <button
              type="button"
              onClick={() => navigate("/notifications")}
              className="mt-4 inline-flex items-center justify-center rounded-xl border border-[#d8c9f3] px-4 py-2 text-sm font-bold text-[#2D133A] hover:bg-purple-50"
            >
              Open notifications
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default NotificationDetailPage;