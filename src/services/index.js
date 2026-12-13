import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "https://api.waliyyapp.com/api/v1";
const apiService = axios.create({
  baseURL: API_BASE_URL,
  responseType: "json",
  timeout: 20000,
});

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : email;

export const register = async (payload) => {
  try {
    const response = await apiService.post("/auth/signup", {
      ...payload,
      ...(payload?.email ? { email: normalizeEmail(payload.email) } : {}),
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getUsersCount = async () => {
  try {
    const response = await apiService.get("counter/discounted");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const login = async (payload) => {
  try {
    const response = await apiService.post("/auth/login", payload);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

export const verifyAdmin2FA = async (payload) => {
  try {
    const response = await apiService.post("/auth/admin/verify-2fa", payload);
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

export const resendAdmin2FA = async (payload) => {
  try {
    const response = await apiService.post("/auth/admin/resend-2fa", payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const forgotPassword = async (payload) => {
  try {
    const response = await apiService.put("/auth/forgot-password", {
      ...payload,
      ...(payload?.email ? { email: normalizeEmail(payload.email) } : {}),
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const resetPassword = async (payload) => {
  try {
    const response = await apiService.put(`/auth/reset-password`, {
      ...payload,
      ...(payload?.otp ? { otp: String(payload.otp).trim() } : {}),
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const verifyOtp = async (payload) => {
  try {
    const response = await apiService.put(`/auth/verify-email`, {
      ...payload,
      ...(payload?.otp ? { otp: String(payload.otp).trim() } : {}),
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const resendVerificationEmail = async (email) => {
  try {
    const response = await apiService.post(`/auth/resend-verification`, {
      email: normalizeEmail(email),
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const changePassword = async (payload, token) => {
  try {
    const response = await apiService.put("/account/change-password", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateAccountGender = async (gender, token) => {
  try {
    const response = await apiService.put(
      "/account/gender",
      { gender },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const logoutFunc = async (accessToken) => {
  try {
    const response = await apiService.delete("/auth/logout", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const userRegistration = async (payload, accessToken) => {
  try {
    const response = await apiService.post("/parent/child", payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateUserProfile = async (payload, id, accessToken) => {
  try {
    const response = await apiService.put(`/parent/child/${id}`, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMatch = async (id, accessToken) => {
  try {
    const response = await apiService.get(`/match/child/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const cancelMatch = async (id, payload, accessToken) => {
  try {
    const response = await apiService.put(
      `/match/cancel/child/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const acceptProposal = async (id, payload, accessToken) => {
  try {
    const response = await apiService.put(
      `/match/like/child/${id}/?type=received`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getLikes = async (id, type, accessToken) => {
  try {
    const response = await apiService.get(
      `/match/like/child/${id}/?type=${type}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const likeProfile = async (id, payload, accessToken) => {
  try {
    const response = await apiService.post(`/match/like/child/${id}`, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response;
  } catch (error) {
    throw error;
  }
};
export const reactToLike = async (id, payload, accessToken) => {
  try {
    const response = await apiService.put(`/match/like/child/${id}`, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response;
  } catch (error) {
    throw error;
  }
};
export const unlikeProfile = async (id, payload, accessToken) => {
  try {
    const response = await apiService.put(
      `/match/unlike/child/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response;
  } catch (error) {
    throw error;
  }
};

export const filterSuitors = async (payload, accessToken, id) => {
  try {
    const response = await apiService.post(
      `parent/child/preference/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    throw error;
  }
};
export const updateFilter = async (payload, accessToken, id) => {
  try {
    const response = await apiService.put(
      `parent/child/preference/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    throw error;
  }
};
export const getChildPreferences = async (accessToken, id) => {
  try {
    const response = await apiService.get(`parent/child/preference/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getChildren = async (accessToken) => {
  try {
    const response = await apiService.get("parent/children", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getChild = async (id, accessToken) => {
  try {
    const response = await apiService.get(`/parent/child/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getRecommedations = async (id, accessToken, page, limit, search = "") => {
  try {
    const searchParam = search && search.trim() ? `&search=${encodeURIComponent(search.trim())}` : "";
    const response = await apiService.get(
      `/parent/child/${id}/recommendations?page=${page}&limit=${limit}${searchParam}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (id, accessToken) => {
  try {
    const response = await apiService.get(`/recommendation/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllUsers = async (accessToken, page, limit, search = "") => {
  try {
    const searchParam = search && search.trim() ? `&search=${encodeURIComponent(search.trim())}` : "";
    const response = await apiService.get(
      `/parent/?page=${page}&limit=${limit}${searchParam}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getPlans = async () => {
  try {
    const response = await apiService.get("/plans/");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const verifyPromoPayment = async (reference, accessToken) => {
  try {
    const response = await apiService.post(
      `/payment/verify-promo-payment`,
      { reference },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getCurrentPlan = async (token) => {
  try {
    const response = await apiService.get("/subscriptions/active", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const makePayment = async (payload, accessToken, id) => {
  try {
    const response = await apiService.post(
      `/payment/make-payment/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getOrderID = async (id, accessToken) => {
  try {
    const response = await apiService.get(`/payment/paypal-capture/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getPaymentHistory = async (token) => {
  try {
    const response = await apiService.get("/payment/payments", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const getSubHistory = async (token) => {
  try {
    const response = await apiService.get("/subscriptions", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteAccount = async (token, payload) => {
  try {
    const response = await apiService.put(`/account/delete`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteChild = async (id, token) => {
  try {
    const response = await apiService.delete(`/parent/child/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const addAlternateEmail = async (payload, token) => {
  try {
    const response = await apiService.post(
      `/account/alternate-email`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const verifyAltEmail = async (token, payload) => {
  try {
    const response = await apiService.put(`/account/alternate-email`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};