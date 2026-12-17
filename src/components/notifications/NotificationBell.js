import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "@mui/material/Badge";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import CampaignIcon from "@mui/icons-material/Campaign";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PeopleIcon from "@mui/icons-material/People";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNotifications } from "../../context/NotificationContext";
import {
  CATEGORY_META,
  formatNotificationTime,
  getNotificationStatus,
  navigateToNotification,
} from "../../utils/notifications";

const ICONS = {
  campaign: CampaignIcon,
  favorite: FavoriteIcon,
  people: PeopleIcon,
  info: InfoIcon,
};

const PANEL_LIMIT = 5;

const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) refresh({ silent: true });
  };

  const handleItemClick = (item) => {
    markAsRead(item.id);
    setOpen(false);
    navigateToNotification(navigate, item);
  };

  const recent = notifications.slice(0, PANEL_LIMIT);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className="h-12 w-12 flex items-center justify-center bg-[#a37eff] rounded-full hover:bg-[#8d63f2] transition"
      >
        <Badge badgeContent={unreadCount} max={99} color="error">
          {unreadCount > 0 ? (
            <NotificationsActiveIcon className="text-white text-2xl" />
          ) : (
            <NotificationsNoneIcon className="text-white text-2xl" />
          )}
        </Badge>
      </button>

      {open && (
        <div className="fixed left-4 right-4 top-16 z-[130] flex max-h-[calc(100vh-5rem)] flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl sm:left-auto sm:right-8 sm:w-[340px]">
          <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-purple-50 px-5 py-4">
            <div>
              <p className="font-extrabold text-[#2D133A]">Notifications</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs font-bold text-[#7E3FF2] hover:text-[#5b20c7] whitespace-nowrap"
              >
                <CheckCircleOutlineIcon sx={{ fontSize: 15 }} /> Mark all read
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <NotificationsNoneIcon sx={{ fontSize: 38 }} className="text-gray-200" />
              <p className="font-bold text-[#2D133A] mt-2">No notifications yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Likes, matches and admin updates will appear here.
              </p>
            </div>
          ) : (
            <div className="min-h-0 flex-1 divide-y divide-gray-50 overflow-y-auto">
              {recent.map((item) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.account;
                const Icon = ICONS[meta.icon] || InfoIcon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full text-left gap-3 px-5 py-3.5 transition hover:bg-purple-50/60 ${
                      !item.isRead ? "bg-[#FAF7FF]" : ""
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: meta.background, color: meta.color }}
                    >
                      <Icon sx={{ fontSize: 18 }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2D133A] truncate flex-1">
                          {item.title}
                        </span>
                        {!item.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#7E3FF2] flex-shrink-0" />
                        )}
                      </span>
                      <span className="block text-xs text-gray-500 line-clamp-2 mt-0.5">
                        {item.message}
                      </span>
                      <span className="block text-[11px] text-gray-400 mt-1">
                        {item.category === "admin"
                          ? `${item.actor?.displayId || "WaliyyApp Official"} · `
                          : ""}
                        {meta.label} · {getNotificationStatus(item)} · {formatNotificationTime(item.createdAt)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/notifications");
            }}
            className="flex w-full flex-shrink-0 items-center justify-center gap-2 bg-[#F7F3FF] py-3.5 text-sm font-bold text-[#7E3FF2] transition hover:bg-[#ede3ff]"
          >
            View all notifications <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
