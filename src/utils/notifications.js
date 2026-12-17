/**
 * Normalisation + navigation helpers for the user notification UI.
 * The API returns `{ success, message, data }`; these helpers give every
 * component the same flat notification object.
 */

const pick = (source, keys) => {
  if (!source || typeof source !== "object") return undefined;
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
  }
  return undefined;
};

const asId = (value) => (value === undefined || value === null ? null : String(value));

const asNumber = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const asBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return ["true", "1", "yes", "read"].includes(value.trim().toLowerCase());
  return Boolean(value);
};

export const normalizeCategory = (raw) => {
  const value = String(raw ?? "").trim().toLowerCase();
  if (["like", "likes", "profile_like", "profile-like", "interest", "profile_interest"].includes(value)) return "like";
  if (["match", "matches", "mutual_match", "mutual-match", "new_match"].includes(value)) return "match";
  if (["admin", "announcement", "announcements", "broadcast", "system", "notice"].includes(value)) return "admin";
  return "account"; // ACCOUNT + PROFILE_REMINDER
};

export const CATEGORY_META = {
  admin: {
    label: "Admin message",
    icon: "campaign",
    color: "#7E3FF2",
    background: "#F2EEFB",
  },
  like: {
    label: "Like",
    icon: "favorite",
    color: "#E0436C",
    background: "#FDECF2",
  },
  match: {
    label: "Match",
    icon: "people",
    color: "#0E9F6E",
    background: "#E6F7F0",
  },
  account: {
    label: "Account",
    icon: "info",
    color: "#B45309",
    background: "#FFF5E6",
  },
};

export const normalizeNotification = (raw = {}) => {
  const data = pick(raw, ["data", "meta", "payload", "metadata"]) || {};
  const rawRead = pick(raw, ["isRead", "read", "seen", "is_read"]);
  const actor = pick(raw, ["actor", "from", "sender", "initiator", "user"]) || {};
  const rawStatus = String(pick(raw, ["status"]) ?? "").toLowerCase();
  const deliveryStatus = pick(raw, [
    "deliveryStatus",
    "delivery_status",
    "deliveryState",
    "delivery_state",
  ]);
  const knownDeliveryStatuses = ["sent", "delivered", "failed", "scheduled", "pending"];

  return {
    id: asId(pick(raw, ["id", "_id", "notificationId"])),
    title: String(pick(raw, ["title", "heading", "subject"]) ?? "Notification"),
    message: String(pick(raw, ["message", "body", "description", "text", "content"]) ?? ""),
    category: normalizeCategory(pick(raw, ["category", "type", "notificationType"])),
    isRead: rawRead === undefined
      ? rawStatus === "read" || Boolean(pick(raw, ["readAt", "read_at"]))
      : asBoolean(rawRead),
    createdAt: pick(raw, ["createdAt", "created_at", "timestamp", "sentAt", "date"]) || new Date().toISOString(),
    readAt: pick(raw, ["readAt", "read_at"]) || null,
    deliveryStatus: deliveryStatus || (knownDeliveryStatuses.includes(rawStatus) ? rawStatus : null),
    actor: {
      id: asId(pick(actor, ["id", "_id", "childId"])),
      displayId: pick(actor, ["displayId", "displayID", "name", "firstName"]) || null,
    },
    data: typeof data === "object" ? data : {},
  };
};

export const getNotificationStatus = (notification) => {
  const status = String(notification?.deliveryStatus || "").toLowerCase();
  if (status === "pending" || status === "scheduled") return "Scheduled";
  if (status === "delivered") return "Delivered";
  if (status === "failed") return "Failed";
  if (status === "sent") return "Sent";
  return notification?.isRead ? "Read" : "Unread";
};

export const normalizeListResponse = (response) => {
  const envelope = response && response.data !== undefined ? response.data : response;
  const payload = envelope && envelope.data !== undefined ? envelope.data : envelope;

  const rawItems =
    (Array.isArray(payload) && payload) ||
    pick(payload, ["items", "notifications", "results", "docs", "data"]) ||
    [];
  const items = (Array.isArray(rawItems) ? rawItems : []).map(normalizeNotification);

  return {
    items,
    total: asNumber(pick(payload, ["total", "totalCount", "count"])) ?? items.length,
    unreadCount: asNumber(pick(payload, ["unreadCount", "unread_count", "unread"])),
    totalPages: asNumber(pick(payload, ["totalPages"])) ?? 1,
  };
};

export const normalizeCountResponse = (response) => {
  const envelope = response && response.data !== undefined ? response.data : response;
  const payload = envelope && envelope.data !== undefined ? envelope.data : envelope;
  if (typeof payload === "number") return payload;
  const value = pick(payload, ["count", "unreadCount", "unread_count", "unread", "total"]);
  return asNumber(value) ?? 0;
};

export const formatNotificationTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diff = now.getTime() - date.getTime();
  if (diff < 60 * 1000) return "Just now";
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}m ago`;
  if (diff < 24 * 60 * 60 * 1000 && date.toDateString() === now.toDateString()) {
    return `Today, ${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  });
};

/**
 * Work out where a notification should take the user when tapped.
 * Mirrors the mobile notification pattern: open the notification detail first
 * so the message is always readable, then offer context-aware actions.
 */
export const getNotificationTarget = (notification) => {
  const data = notification?.data || {};
  const category = notification?.category;
  const route = String(data.route || "").toLowerCase();
  const action = String(data.action || "").toLowerCase();
  const profileId =
    pick(data, ["profileId", "profile_id", "childId", "child_id", "profile", "userId"]) ||
    notification?.actor?.id ||
    null;

  if (route === "profilesetup" || action === "completeprofile" || data.type === "profile_completion") {
    return { type: "profileSetup" };
  }
  if (route === "likes" || category === "like") {
    return { type: "tab", tab: "likes", profileId };
  }
  if (route === "match" || category === "match") {
    return { type: "tab", tab: "match", profileId };
  }
  if (route === "profile" || action === "viewprofile") {
    return profileId ? { type: "profile", profileId } : { type: "tab", tab: "likes" };
  }
  if (profileId) {
    return { type: "profile", profileId };
  }
  return { type: "detail" };
};

/** Map a notification to an existing web route. */
export const getNotificationPath = (notification) => {
  const data = notification?.data || {};
  const route = String(data.route || "").toLowerCase();
  const action = String(data.action || "").toLowerCase();
  const status = String(data.status || "").toLowerCase();
  const profileId =
    pick(data, ["profileId", "profile_id", "childId", "child_id", "profile", "userId"]) ||
    null;

  if (route === "profilesetup" || action === "completeprofile") return "/get-started";

  // A withdrawn, cancelled or declined like/match must never reopen the other
  // person's profile. Send the user to the relevant list instead.
  if (["withdrawn", "cancelled", "canceled", "declined"].includes(status)) {
    return route === "match" || notification?.category === "match" ? "/match" : "/likes";
  }

  // Likes and matches always open their list pages. The list is resilient to a
  // profile that was deleted after the notification was created, whereas
  // /profile/:id would dead-end on a "not found" screen.
  if (route === "likes" || notification?.category === "like") return "/likes";
  if (route === "match" || notification?.category === "match") return "/match";

  // Only explicit profile links should open a profile directly.
  if ((route === "profile" || action === "viewprofile") && profileId) {
    return `/recommended/${profileId}`;
  }

  if (notification?.category === "admin" && notification?.id) {
    return `/notifications/${encodeURIComponent(notification.id)}`;
  }

  // Account updates stay in the history list, focused on the selected item.
  if (notification?.category === "account") {
    return notification?.id
      ? `/notifications?focus=${encodeURIComponent(notification.id)}`
      : "/notifications";
  }

  if (profileId) return `/recommended/${profileId}`;
  return "/notifications";
};

/**
 * Shared navigation helper used by the bell panel and notifications page.
 * Matches mobile: always open the notification detail page first so the message
 * is readable and context-aware actions are available. Profile-setup is the
 * only direct route.
 */
export const navigateToNotification = (navigate, notification) => {
  if (!navigate || !notification) return;
  const target = getNotificationTarget(notification);

  if (target.type === "profileSetup") {
    navigate("/get-started");
    return;
  }

  if (notification.id) {
    navigate(`/notifications/${encodeURIComponent(notification.id)}`, {
      state: { notification },
    });
    return;
  }

  // Fallback for malformed items without an id.
  navigate(getNotificationPath(notification));
};
