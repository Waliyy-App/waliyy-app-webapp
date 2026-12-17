import React, { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SidebarComponent from "../components/sidebar/Sidebar";
import Navigation from "../components/sidebar/Navigation";
import MobileNav from "../components/sidebar/MobileBottomNav";
import { usePersistedState } from "../utils.js";
import { useNotifications } from "../context/NotificationContext";
import {
  CATEGORY_META,
  formatNotificationTime,
  getNotificationStatus,
  navigateToNotification,
} from "../utils/notifications";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import CampaignIcon from "@mui/icons-material/Campaign";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PeopleIcon from "@mui/icons-material/People";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const ICONS = {
  campaign: CampaignIcon,
  favorite: FavoriteIcon,
  people: PeopleIcon,
  info: InfoIcon,
};

const FILTERS = [
  { key: "all", label: "All", Icon: NotificationsNoneIcon },
  { key: "admin", label: "Admin Messages", Icon: CampaignIcon },
  { key: "like", label: "Likes", Icon: FavoriteIcon },
  { key: "match", label: "Matches", Icon: PeopleIcon },
  { key: "account", label: "Account Updates", Icon: InfoIcon },
];

const NotificationsPage = () => {
  const [isOpen, setIsOpen] = usePersistedState("isOpen", false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get("focus");
  const focusRef = useRef(null);
  const {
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
  } = useNotifications();

  const handleOpen = (item) => {
    markAsRead(item.id);
    navigateToNotification(navigate, item);
  };

  useEffect(() => {
    if (!focusId || !focusRef.current) return;
    focusRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusId, notifications]);

  return (
    <div className="flex flex-col lg:flex-row">
      <SidebarComponent
        isOpen={isOpen}
        toggleMenu={() => setIsOpen(!isOpen)}
      />
      <main
        className={`${
          isOpen ? "ml-0 lg:ml-[100px]" : "ml-0 lg:ml-[280px]"
        } w-full min-w-0 transition-all duration-300 bg-[#d4c4fb1d] min-h-screen`}
      >
        <Navigation />

        <div className="py-8 px-4 sm:px-8 max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D133A]">
                Notifications
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {unreadCount > 0
                  ? `${unreadCount} unread message${unreadCount === 1 ? "" : "s"}`
                  : `${total} message${total === 1 ? "" : "s"}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => refresh()}
                disabled={refreshing}
                className="px-4 py-2 rounded-xl border border-purple-200 text-sm font-bold text-[#7E3FF2] hover:bg-purple-50 disabled:opacity-50 transition"
              >
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#a37eff] text-white text-sm font-bold hover:bg-[#8d63f2] transition"
                >
                  <CheckCircleOutlineIcon sx={{ fontSize: 17 }} /> Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
            {FILTERS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                aria-pressed={category === key}
                className={`inline-flex h-[34px] w-[140px] shrink-0 items-center justify-center gap-1 rounded-full px-2 text-[10px] font-bold leading-none whitespace-nowrap transition sm:h-[38px] sm:w-[152px] sm:gap-1.5 sm:px-3 sm:text-xs lg:h-[42px] lg:w-[168px] lg:gap-2 lg:px-4 lg:text-sm ${
                  category === key
                    ? "bg-[#a37eff] text-white shadow"
                    : "bg-white text-[#2D133A] border border-purple-100 hover:bg-purple-50"
                }`}
              >
                <Icon sx={{ fontSize: { xs: 14, sm: 16, lg: 18 } }} /> {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              ⚠️ {error}
              <button
                type="button"
                onClick={() => refresh()}
                className="ml-3 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* List */}
          <div className="bg-white rounded-2xl shadow-sm border border-purple-50 overflow-hidden">
            {loading ? (
              <div className="divide-y divide-gray-50">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex gap-3 px-5 py-4 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="h-4 bg-gray-100 rounded w-1/3" />
                      <div className="h-3 bg-gray-100 rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <NotificationsNoneIcon sx={{ fontSize: 48 }} className="text-gray-200" />
                <p className="font-extrabold text-[#2D133A] mt-3">Nothing here yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  {category === "all"
                    ? "Likes, matches and admin updates will appear here."
                    : `No ${category} notifications yet.`}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {notifications.map((item) => {
                  const meta = CATEGORY_META[item.category] || CATEGORY_META.account;
                  const Icon = ICONS[meta.icon] || InfoIcon;
                  return (
                    <div
                      key={item.id}
                      ref={item.id === focusId ? focusRef : undefined}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpen(item)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleOpen(item);
                        }
                      }}
                      className={`group flex gap-3 px-4 sm:px-5 py-4 cursor-pointer transition ${
                        item.id === focusId ? "ring-2 ring-inset ring-[#a37eff]" : ""
                      } ${
                        !item.isRead ? "bg-[#FAF7FF] hover:bg-[#f2eaff]" : "hover:bg-purple-50/40"
                      }`}
                    >
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: meta.background, color: meta.color }}
                      >
                        <Icon sx={{ fontSize: 19 }} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-[#2D133A] truncate flex-1">
                            {item.title}
                          </p>
                          {!item.isRead && (
                            <span className="w-2.5 h-2.5 rounded-full bg-[#7E3FF2] flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 whitespace-pre-wrap mt-0.5">
                          {item.message}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: meta.background, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                          {item.category === "admin" && (
                            <span className="text-xs text-gray-500">
                              From {item.actor?.displayId || "WaliyyApp Official"}
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {formatNotificationTime(item.createdAt)}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">
                            {getNotificationStatus(item)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center gap-2 flex-shrink-0">
                        {!item.isRead && (
                          <button
                            type="button"
                            title="Mark as read"
                            aria-label="Mark as read"
                            onClick={(event) => {
                              event.stopPropagation();
                              markAsRead(item.id);
                            }}
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          >
                            <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Delete"
                          aria-label="Delete notification"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeNotification(item.id);
                          }}
                          className="p-2.5 rounded-lg bg-red-100 text-red-600 border border-red-200 hover:bg-red-200 hover:text-red-700 transition"
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 20 }} />
                        </button>
                        <ArrowForwardIcon sx={{ fontSize: 16 }} className="text-gray-300" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                type="button"
                onClick={loadMore}
                className="px-6 py-3 rounded-xl border border-purple-200 text-sm font-bold text-[#7E3FF2] hover:bg-purple-50 transition"
              >
                Load older notifications
              </button>
            </div>
          )}
        </div>
      </main>
      <MobileNav />
    </div>
  );
};

export default NotificationsPage;
