import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "https://api.waliyyapp.com/api/v1";
const apiService = axios.create({
  baseURL: API_BASE_URL,
  responseType: "json",
  timeout: 20000,
});

const authHeaders = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

/**
 * User-facing notification API.
 * All responses keep the standard `{ success, message, data }` envelope;
 * normalisation happens in `src/utils/notifications.js`.
 */

export const getMyNotifications = async (
  token,
  { page = 1, limit = 20, category = "all", unreadOnly = false } = {}
) => {
  const response = await apiService.get(
    "/notifications",
    { params: { page, limit, category, unreadOnly }, ...authHeaders(token) }
  );
  return response.data;
};

export const getMyNotification = async (token, id) => {
  const response = await apiService.get(
    `/notifications/${encodeURIComponent(id)}`,
    authHeaders(token)
  );
  return response.data;
};

export const getUnreadNotificationCount = async (token) => {
  const response = await apiService.get("/notifications/unread-count", authHeaders(token));
  return response.data;
};

export const markNotificationAsRead = async (token, id) => {
  const response = await apiService.patch(`/notifications/${id}/read`, {}, authHeaders(token));
  return response.data;
};

export const markAllNotificationsAsRead = async (token) => {
  const response = await apiService.patch("/notifications/read-all", {}, authHeaders(token));
  return response.data;
};

export const deleteNotification = async (token, id) => {
  const response = await apiService.delete(`/notifications/${id}`, authHeaders(token));
  return response.data;
};
