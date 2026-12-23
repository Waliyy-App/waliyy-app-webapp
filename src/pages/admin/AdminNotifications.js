import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import AdminLayout from "./AdminLayout";
import { useAuthContext } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils.js";
import {
  getAdminNotifications,
  getAdminNotificationStats,
  getNotificationRecipients,
  sendAdminNotification,
} from "../../services/adminService";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SendIcon from "@mui/icons-material/Send";
import HistoryIcon from "@mui/icons-material/History";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import EventIcon from "@mui/icons-material/Event";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ScheduleIcon from "@mui/icons-material/Schedule";
import EmailIcon from "@mui/icons-material/Email";

const CATEGORIES = ["ADMIN", "LIKE", "MATCH", "ACCOUNT", "PROFILE_REMINDER"];
const LIMIT = 20;

const EMPTY_FORM = {
  title: "",
  body: "",
  category: "ADMIN",
  audience: "ALL",
  scheduledAt: "",
  dedupeKey: "",
  sendEmail: false,
};

const FORMAL_TEMPLATE = {
  title: "Important update from WaliyyApp",
  body:
    "Dear member,\n\n" +
    "We would like to inform you about an important update concerning your WaliyyApp account and experience.\n\n" +
    "Please review the details carefully and reach out to our support team if you have any questions.\n\n" +
    "Thank you for being part of the WaliyyApp community.",
};

const EMPTY_CRITERIA = {
  role: "USER",
  hasProfile: "",
  profileComplete: "",
  isSubscribed: "",
  verified: "",
  blocked: false,
  deactivated: false,
};

const categoryStyles = {
  ADMIN: "bg-purple-100 text-purple-700",
  LIKE: "bg-pink-100 text-pink-700",
  MATCH: "bg-emerald-100 text-emerald-700",
  ACCOUNT: "bg-blue-100 text-blue-700",
  PROFILE_REMINDER: "bg-amber-100 text-amber-700",
};

const statistics = [
  { key: "total", label: "Total sent", Icon: NotificationsActiveIcon, tone: "bg-purple-50 text-purple-600" },
  { key: "unread", label: "Unread", Icon: ErrorOutlineIcon, tone: "bg-amber-50 text-amber-600" },
  { key: "read", label: "Read", Icon: CheckCircleIcon, tone: "bg-emerald-50 text-emerald-600" },
  { key: "failed", label: "Failed", Icon: ErrorOutlineIcon, tone: "bg-red-50 text-red-500" },
  { key: "pending", label: "Scheduled", Icon: ScheduleIcon, tone: "bg-blue-50 text-blue-600" },
];

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const unwrap = (res, fallback) => res?.data ?? res ?? fallback;

const AdminNotifications = () => {
  const { token } = useAuthContext();

  const [tab, setTab] = useState("compose");
  const [form, setForm] = useState(EMPTY_FORM);
  const [criteria, setCriteria] = useState(EMPTY_CRITERIA);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [recipientSearch, setRecipientSearch] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [searchingRecipients, setSearchingRecipients] = useState(false);
  const [recipientError, setRecipientError] = useState(null);

  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyCategory, setHistoryCategory] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);

  useEffect(() => {
    if (!selectedHistoryItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedHistoryItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedHistoryItem]);

  const totalPages = Math.max(1, Math.ceil(historyTotal / LIMIT));

  const fetchStats = useCallback(async () => {
    if (!token) return;
    try {
      setLoadingStats(true);
      setStatsError(null);
      const res = await getAdminNotificationStats(token);
      setStats(unwrap(res, {}));
    } catch (err) {
      // Stats are supplementary; keep the compose flow usable if they fail.
      setStats(null);
      setStatsError(getErrorMessage(err, "Could not load notification stats"));
    } finally {
      setLoadingStats(false);
    }
  }, [token]);

  const fetchHistory = useCallback(async (overrides = {}) => {
    if (!token) return;
    try {
      setHistoryLoading(true);
      const res = await getAdminNotifications(token, {
        page: overrides.page ?? historyPage,
        limit: LIMIT,
        category: overrides.category ?? historyCategory,
      });
      const data = unwrap(res, {});
      setHistory(data.items ?? []);
      setHistoryTotal(data.total ?? 0);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load notification history."));
    } finally {
      setHistoryLoading(false);
    }
  }, [token, historyPage, historyCategory]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (tab === "history") fetchHistory();
  }, [tab, fetchHistory]);

  useEffect(() => {
    if (form.audience !== "USERS" || !token) {
      setRecipients([]);
      setRecipientError(null);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setSearchingRecipients(true);
        setRecipientError(null);
        const res = await getNotificationRecipients(token, recipientSearch, 100);
        const data = unwrap(res, {});
        if (active) setRecipients(data.users ?? []);
      } catch (err) {
        if (active) {
          setRecipients([]);
          setRecipientError(getErrorMessage(err, "Could not search recipients."));
        }
      } finally {
        if (active) setSearchingRecipients(false);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.audience, recipientSearch, token]);

  const audienceSummary = useMemo(() => {
    if (form.audience === "USERS") {
      return selectedUsers.length === 1
        ? selectedUsers[0].name
        : `${selectedUsers.length} selected user${selectedUsers.length === 1 ? "" : "s"}`;
    }
    if (form.audience === "SEGMENT") {
      const parts = [];
      parts.push(criteria.role === "ADMIN" ? "Admins" : "Parents");
      if (criteria.hasProfile !== "") parts.push(criteria.hasProfile === "true" ? "with a profile" : "without a profile");
      if (criteria.profileComplete !== "") parts.push(criteria.profileComplete === "true" ? "complete profiles" : "incomplete profiles");
      if (criteria.isSubscribed !== "") parts.push(criteria.isSubscribed === "true" ? "subscribed" : "not subscribed");
      if (criteria.verified !== "") parts.push(criteria.verified === "true" ? "verified" : "unverified");
      if (criteria.blocked) parts.push("blocked");
      if (criteria.deactivated) parts.push("deactivated");
      return parts.join(" · ");
    }
    return "All active users";
  }, [form.audience, selectedUsers, criteria]);

  const updateForm = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const updateCriteria = (field, value) => setCriteria((prev) => ({ ...prev, [field]: value }));

  const toggleUser = (user) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user]
    );
  };

  const resetCompose = () => {
    setForm(EMPTY_FORM);
    setCriteria(EMPTY_CRITERIA);
    setSelectedUsers([]);
    setRecipientSearch("");
    setRecipientError(null);
  };

  const buildPayload = () => {
    const payload = {
      audience: form.audience,
      category: form.category,
      title: form.title.trim(),
      body: form.body.trim(),
      dedupeKey: form.dedupeKey.trim() || null,
      sendEmail: Boolean(form.sendEmail),
    };

    if (form.audience === "USERS") {
      payload.userIds = selectedUsers.map((u) => u.id);
    } else if (form.audience === "SEGMENT") {
      const resolved = { role: criteria.role, blocked: criteria.blocked, deactivated: criteria.deactivated };
      ["hasProfile", "profileComplete", "isSubscribed", "verified"].forEach((key) => {
        if (criteria[key] !== "") resolved[key] = criteria[key] === "true";
      });
      payload.criteria = resolved;
    }

    if (form.scheduledAt) {
      const date = new Date(form.scheduledAt);
      if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
        toast.error("Schedule time must be in the future.");
        return null;
      }
      if (form.sendEmail) {
        toast.error("Email can only be sent immediately. Turn off email or clear the schedule time.");
        return null;
      }
      payload.scheduledAt = date.toISOString();
    }
    return payload;
  };

  const openConfirmation = () => {
    if (form.title.trim().length < 2 || form.body.trim().length < 2) {
      toast.error("Add a title and message before sending.");
      return;
    }
    if (form.audience === "USERS" && selectedUsers.length === 0) {
      toast.error("Select at least one recipient.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleSend = async () => {
    const payload = buildPayload();
    if (!payload) return;

    try {
      setSending(true);
      const res = await sendAdminNotification(token, payload);
      const data = unwrap(res, {});
      const emailNote =
        data.email && data.email.requested
          ? ` Email: ${data.email.sent} sent${data.email.failed ? `, ${data.email.failed} failed` : ""}.`
          : "";
      toast.success(
        data.scheduled
          ? `Scheduled for ${formatDate(data.scheduledAt)}.`
          : `Delivered to ${data.created ?? 0} user${data.created === 1 ? "" : "s"}${
              data.duplicates ? ` (${data.duplicates} duplicate(s) skipped)` : ""
            }.${emailNote}`
      );
      setConfirmOpen(false);
      resetCompose();
      fetchStats();
      setHistoryPage(1);
      fetchHistory({ page: 1, category: historyCategory });
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to send notification."));
    } finally {
      setSending(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#2D133A]">Notifications</h1>
        <p className="text-gray-500 mt-1">
          Send announcements and see what your members are receiving.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {statistics.map(({ key, label, Icon, tone }) => (
          <div
            key={key}
            className="bg-white rounded-2xl border border-purple-50 shadow-sm p-5 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tone}`}>
              <Icon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-2xl font-extrabold text-[#2D133A]">
                {loadingStats ? "…" : (stats?.[key] ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {statsError && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
          ⚠️ {statsError}
        </p>
      )}

      {stats?.byCategory && Object.keys(stats.byCategory).length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-gray-400 mr-1">By category</span>
          {Object.entries(stats.byCategory).map(([category, count]) => (
            <span
              key={category}
              className={`px-3 py-1 rounded-full text-xs font-bold ${categoryStyles[category] ?? "bg-gray-100 text-gray-600"}`}
            >
              {category.replaceAll("_", " ")} · {count}
            </span>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-purple-100">
        {[
          { id: "compose", label: "Compose", Icon: SendIcon },
          { id: "history", label: "History", Icon: HistoryIcon },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-3 -mb-px border-b-2 font-bold text-sm transition ${
              tab === id
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-400 hover:text-purple-500"
            }`}
          >
            <Icon fontSize="small" /> {label}
          </button>
        ))}
      </div>

      {tab === "compose" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-purple-50 shadow-sm p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-extrabold text-[#2D133A]">New notification</h2>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    title: FORMAL_TEMPLATE.title,
                    body: FORMAL_TEMPLATE.body,
                    category: "ADMIN",
                  }))
                }
                className="text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-lg px-3 py-2 transition"
              >
                Use formal template
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="block md:col-span-2">
                <span className="text-sm font-bold text-[#2D133A]">Title</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateForm("title", e.target.value)}
                  maxLength={120}
                  placeholder="e.g. Important update from WaliyyApp"
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                />
                <span className="text-xs text-gray-400">{form.title.length}/120</span>
              </label>

              <label className="block md:col-span-2">
                <span className="text-sm font-bold text-[#2D133A]">Message</span>
                <textarea
                  value={form.body}
                  onChange={(e) => updateForm("body", e.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder="Write a clear, formal message for your members…"
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 resize-y"
                />
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-gray-400">
                    Use a courteous, formal tone. Admin messages are signed off as
                    “The WaliyyApp Team”.
                  </span>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {form.body.length}/2000
                  </span>
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-[#2D133A]">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => updateForm("category", e.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-[#2D133A]">Send time</span>
                <input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={(e) => updateForm("scheduledAt", e.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                />
                <span className="text-xs text-gray-400">Leave empty to send immediately.</span>
              </label>

              <label className="block md:col-span-2">
                <span className="text-sm font-bold text-[#2D133A]">
                  Dedupe key <span className="font-normal text-gray-400">(optional)</span>
                </span>
                <input
                  type="text"
                  value={form.dedupeKey}
                  onChange={(e) => updateForm("dedupeKey", e.target.value)}
                  maxLength={160}
                  placeholder="e.g. launch-announcement-nov-2026"
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                />
                <span className="text-xs text-gray-400">
                  Prevents the same message being delivered twice to a user.
                </span>
              </label>

              <label
                className={`block md:col-span-2 rounded-xl border-2 p-4 transition ${
                  form.sendEmail
                    ? "border-purple-500 bg-purple-50/60"
                    : "border-gray-100"
                } ${form.scheduledAt ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <span className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.sendEmail}
                    disabled={Boolean(form.scheduledAt)}
                    onChange={(e) => updateForm("sendEmail", e.target.checked)}
                    className="accent-purple-600 w-4 h-4 mt-1"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-bold text-[#2D133A]">
                      <EmailIcon sx={{ fontSize: 17 }} className="text-purple-500" />
                      Also send as an email
                    </span>
                    <span className="block text-xs text-gray-400 mt-1">
                      Emails every recipient in this audience (all users or the users you
                      selected). Email is sent immediately and cannot be scheduled.
                    </span>
                    {form.scheduledAt && (
                      <span className="block text-xs font-semibold text-amber-600 mt-1">
                        Clear the schedule time to enable email.
                      </span>
                    )}
                  </span>
                </span>
              </label>
            </div>

            {/* Audience */}
            <div className="mt-7 border-t border-gray-100 pt-6">
              <h3 className="text-sm font-extrabold text-[#2D133A] mb-3">Audience</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "ALL", label: "All users", hint: "Every active parent" },
                  { id: "USERS", label: "Specific users", hint: "Choose individuals" },
                  { id: "SEGMENT", label: "Segment", hint: "Filter by profile & status" },
                ].map(({ id, label, hint }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateForm("audience", id)}
                    className={`text-left rounded-xl border-2 p-4 transition ${
                      form.audience === id
                        ? "border-purple-500 bg-purple-50/60"
                        : "border-gray-100 hover:border-purple-200"
                    }`}
                  >
                    <p className="font-bold text-sm text-[#2D133A]">{label}</p>
                    <p className="text-xs text-gray-400 mt-1">{hint}</p>
                  </button>
                ))}
              </div>

              {form.audience === "USERS" && (
                <div className="mt-4 rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
                    <SearchIcon fontSize="small" className="text-gray-400" />
                    <input
                      type="text"
                      value={recipientSearch}
                      onChange={(e) => {
                        setRecipientSearch(e.target.value);
                        setRecipientError(null);
                      }}
                      placeholder="Search by name or email…"
                      className="flex-1 text-sm outline-none"
                    />
                    {searchingRecipients && <span className="text-xs text-gray-400">Searching…</span>}
                  </div>
                  {selectedUsers.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedUsers.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => toggleUser(user)}
                          className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full text-xs font-bold"
                        >
                          {user.name}
                          <CloseIcon sx={{ fontSize: 13 }} />
                        </button>
                      ))}
                    </div>
                  )}
                  {recipientError && (
                    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                      {recipientError}
                    </p>
                  )}
                  <div className="mt-3 max-h-48 overflow-y-auto divide-y divide-gray-50">
                    {recipients.length === 0 && !searchingRecipients && !recipientError ? (
                      <p className="text-sm text-gray-400 py-3 text-center">No matching users.</p>
                    ) : (
                      recipients.map((user) => {
                        const checked = selectedUsers.some((u) => u.id === user.id);
                        return (
                          <label
                            key={user.id}
                            className="flex items-center gap-3 py-2.5 px-1 cursor-pointer hover:bg-purple-50/40 rounded-lg"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleUser(user)}
                              className="accent-purple-600 w-4 h-4"
                            />
                            <span className="flex-1">
                              <span className="block text-sm font-semibold text-[#2D133A]">{user.name}</span>
                              <span className="block text-xs text-gray-400">{user.email}</span>
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {selectedUsers.length} selected
                  </p>
                </div>
              )}

              {form.audience === "SEGMENT" && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-gray-100 p-4">
                  <SelectField
                    label="Role"
                    value={criteria.role}
                    onChange={(value) => updateCriteria("role", value)}
                    options={[
                      { value: "USER", label: "Parents" },
                      { value: "ADMIN", label: "Admins" },
                    ]}
                  />
                  <SelectField
                    label="Has profile"
                    value={criteria.hasProfile}
                    onChange={(value) => updateCriteria("hasProfile", value)}
                    options={[
                      { value: "", label: "Any" },
                      { value: "true", label: "Yes" },
                      { value: "false", label: "No" },
                    ]}
                  />
                  <SelectField
                    label="Profile complete"
                    value={criteria.profileComplete}
                    onChange={(value) => updateCriteria("profileComplete", value)}
                    options={[
                      { value: "", label: "Any" },
                      { value: "true", label: "Complete" },
                      { value: "false", label: "Incomplete" },
                    ]}
                  />
                  <SelectField
                    label="Subscription"
                    value={criteria.isSubscribed}
                    onChange={(value) => updateCriteria("isSubscribed", value)}
                    options={[
                      { value: "", label: "Any" },
                      { value: "true", label: "Subscribed" },
                      { value: "false", label: "Not subscribed" },
                    ]}
                  />
                  <SelectField
                    label="Email verification"
                    value={criteria.verified}
                    onChange={(value) => updateCriteria("verified", value)}
                    options={[
                      { value: "", label: "Any" },
                      { value: "true", label: "Verified" },
                      { value: "false", label: "Unverified" },
                    ]}
                  />
                  <div className="flex items-center gap-6 pt-6">
                    <label className="flex items-center gap-2 text-sm text-[#2D133A]">
                      <input
                        type="checkbox"
                        checked={criteria.blocked}
                        onChange={(e) => updateCriteria("blocked", e.target.checked)}
                        className="accent-purple-600 w-4 h-4"
                      />
                      Blocked only
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[#2D133A]">
                      <input
                        type="checkbox"
                        checked={criteria.deactivated}
                        onChange={(e) => updateCriteria("deactivated", e.target.checked)}
                        className="accent-purple-600 w-4 h-4"
                      />
                      Deactivated only
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-white rounded-2xl border border-purple-50 shadow-sm p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <EventIcon fontSize="small" className="text-purple-500" />
                <h2 className="text-sm font-extrabold text-[#2D133A]">Preview</h2>
              </div>
              <div className="rounded-2xl border border-purple-100 bg-[#FAF7FF] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white">
                    <NotificationsActiveIcon sx={{ fontSize: 17 }} />
                  </span>
                  <span className="text-xs font-bold text-purple-500 uppercase tracking-wide">
                    Waliyy
                  </span>
                </div>
                <p className="font-extrabold text-[#2D133A] text-sm">
                  {form.title || "Your notification title"}
                </p>
                <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                  {form.body || "Your message will appear here exactly as members will see it."}
                </p>
                {form.category === "ADMIN" &&
                  form.body.trim() &&
                  !/the\s+waliyyapp\s+team/i.test(form.body) && (
                    <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                      Best regards,{"\n"}The WaliyyApp Team
                    </p>
                  )}
                <p className="text-[11px] text-gray-400 mt-3">Just now · in-app</p>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-400">Category</dt>
                  <dd className="font-bold text-[#2D133A]">{form.category.replaceAll("_", " ")}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-400">Audience</dt>
                  <dd className="font-bold text-[#2D133A] text-right">{audienceSummary}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-400">Delivery</dt>
                  <dd className="font-bold text-[#2D133A]">
                    {form.scheduledAt ? formatDate(form.scheduledAt) : "Immediately"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-400">Email</dt>
                  <dd className="font-bold text-[#2D133A]">
                    {form.sendEmail ? "Also by email" : "In-app only"}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={openConfirmation}
                disabled={sending}
                className="mt-6 w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-xl py-3 transition"
              >
                <SendIcon fontSize="small" />
                {form.scheduledAt ? "Schedule notification" : "Send notification"}
              </button>
              <p className="text-xs text-gray-400 text-center mt-3">
                Members see this in their in-app notification bell and on their devices.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-purple-50 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-50">
            <p className="text-sm text-gray-500">
              {historyTotal.toLocaleString()} notification{historyTotal === 1 ? "" : "s"}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-gray-500">Category:</span>
              <select
                value={historyCategory}
                onChange={(e) => {
                  setHistoryCategory(e.target.value);
                  setHistoryPage(1);
                }}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
              >
                <option value="">All</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-[#F7F3FF] text-[#2D133A] font-bold">
                <tr>
                  <th className="text-left px-5 py-4">Notification</th>
                  <th className="text-left px-5 py-4 hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-4 hidden lg:table-cell">Recipient</th>
                  <th className="text-left px-5 py-4 hidden lg:table-cell">Status</th>
                  <th className="text-left px-5 py-4">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {historyLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-gray-100 rounded-lg w-3/4" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-16 text-gray-400">
                      <NotificationsActiveIcon sx={{ fontSize: 48 }} className="mb-2 block mx-auto text-gray-200" />
                      No notifications sent yet
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr key={item.id} className="hover:bg-purple-50/40 transition-colors">
                      <td className="px-5 py-4 max-w-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedHistoryItem(item)}
                          title={`${item.title || ""}\n\n${item.message || ""}`}
                          aria-label={`View full message for ${item.title || "notification"}`}
                          className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-lg"
                        >
                          <p className="font-semibold text-[#2D133A] truncate group-hover:text-purple-700">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate group-hover:text-gray-600">
                            {item.message}
                          </p>
                        </button>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${categoryStyles[item.category] ?? "bg-gray-100 text-gray-600"}`}
                        >
                          {(item.category ?? "").replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell text-gray-600">
                        {item.user?.name || "—"}
                        {item.user?.email && (
                          <span className="block text-xs text-gray-400">{item.user.email}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.deliveryStatus === "SENT"
                              ? "bg-emerald-100 text-emerald-700"
                              : item.deliveryStatus === "FAILED"
                              ? "bg-red-100 text-red-600"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {(item.deliveryStatus ?? "").toLowerCase()}
                        </span>
                        <span className="block text-xs text-gray-400 mt-1">
                          {item.isRead ? "Read" : "Unread"}
                        </span>
                        {item.emailStatus && item.emailStatus !== "NONE" && (
                          <span
                            className={`block text-xs font-semibold mt-1 ${
                              item.emailStatus === "SENT"
                                ? "text-emerald-600"
                                : "text-red-500"
                            }`}
                          >
                            {item.emailStatus === "SENT" ? "Email sent" : "Email failed"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {item.scheduledAt && !item.publishedAt
                          ? formatDate(item.scheduledAt)
                          : formatDate(item.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!historyLoading && totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-50">
              <p className="text-sm text-gray-500">
                Page {historyPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  disabled={historyPage === 1}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold disabled:opacity-40 hover:bg-gray-50 transition"
                >
                  Previous
                </button>
                <button
                  onClick={() => setHistoryPage((p) => Math.min(totalPages, p + 1))}
                  disabled={historyPage === totalPages}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold disabled:opacity-40 hover:bg-gray-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full notification message */}
      {selectedHistoryItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setSelectedHistoryItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Notification details: ${selectedHistoryItem.title || ""}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-xl p-6"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <NotificationsActiveIcon fontSize="small" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold text-[#2D133A] break-words">
                    {selectedHistoryItem.title || "Notification"}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {formatDate(
                      selectedHistoryItem.scheduledAt && !selectedHistoryItem.publishedAt
                        ? selectedHistoryItem.scheduledAt
                        : selectedHistoryItem.createdAt
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHistoryItem(null)}
                aria-label="Close notification details"
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 flex-shrink-0"
              >
                <CloseIcon fontSize="small" />
              </button>
            </div>

            <div className="rounded-xl bg-[#FAF7FF] border border-purple-100 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-purple-600 mb-2">
                Message
              </p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                {selectedHistoryItem.message || "No message content."}
              </p>
            </div>

            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-500">
              {selectedHistoryItem.category && (
                <div>
                  <dt className="font-bold text-[#2D133A]">Category</dt>
                  <dd className="mt-0.5">
                    {String(selectedHistoryItem.category).replaceAll("_", " ")}
                  </dd>
                </div>
              )}
              {selectedHistoryItem.user?.name && (
                <div>
                  <dt className="font-bold text-[#2D133A]">Recipient</dt>
                  <dd className="mt-0.5">
                    {selectedHistoryItem.user.name}
                    {selectedHistoryItem.user.email
                      ? ` (${selectedHistoryItem.user.email})`
                      : ""}
                  </dd>
                </div>
              )}
              {selectedHistoryItem.deliveryStatus && (
                <div>
                  <dt className="font-bold text-[#2D133A]">Delivery</dt>
                  <dd className="mt-0.5">
                    {String(selectedHistoryItem.deliveryStatus).toLowerCase()} ·{" "}
                    {selectedHistoryItem.isRead ? "Read" : "Unread"}
                  </dd>
                </div>
              )}
              {selectedHistoryItem.emailStatus &&
                selectedHistoryItem.emailStatus !== "NONE" && (
                  <div>
                    <dt className="font-bold text-[#2D133A]">Email</dt>
                    <dd className="mt-0.5">
                      {selectedHistoryItem.emailStatus === "SENT"
                        ? "Email sent"
                        : "Email failed"}
                    </dd>
                  </div>
                )}
            </dl>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={() => setSelectedHistoryItem(null)}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send confirmation */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                <SendIcon fontSize="small" />
              </span>
              <h3 className="text-lg font-extrabold text-[#2D133A]">
                {form.scheduledAt ? "Schedule this notification?" : "Send this notification?"}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              It will be delivered to <strong>{audienceSummary}</strong>
              {form.sendEmail ? " in-app and by email" : " in-app"}.
            </p>
            <div className="mt-4 rounded-xl bg-[#FAF7FF] border border-purple-100 p-4">
              <p className="font-bold text-sm text-[#2D133A]">{form.title}</p>
              <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{form.body}</p>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-500 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={sending}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-bold"
              >
                {sending ? "Sending…" : form.scheduledAt ? "Schedule" : "Send now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

const SelectField = ({ label, value, onChange, options }) => (
  <label className="block">
    <span className="text-xs font-bold text-[#2D133A]">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

export default AdminNotifications;
