import React, { useState, useEffect, useContext, useRef } from "react";
import { useCookies } from "react-cookie";
import { decodeToken, safeJsonParse } from "../utils.js";
import { getCurrentPlan, logoutFunc } from "../services/index.js";
import { getAdminMetrics } from "../services/adminService.js";

const APP_STORAGE_KEYS = [
  "user",
  "children",
  "childId",
  "isOpen",
  "selectedOrderId",
  "last_visit_date",
];

export const AuthContext = React.createContext({
  isLoggedIn: false,
  token: "",
  storeAuthCookie: (data) => { },
  logOut: () => { },
  activePlan: null,
  setActivePlan: () => { },
});

export const AuthContextProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [cookies, setCookie, removeCookie] = useCookies(["waliyy_user"]);
  const [token, setToken] = useState(cookies.waliyy_user);
  const [data, setData] = useState({});
  const [childId, setChildId] = useState("");
  const [authLoading, setAuthLoading] = useState(true); // 🆕 Track loading state
  const [activePlan, setActivePlan] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const loggingOutRef = useRef(false);

  function handleChildId(id) {
    localStorage.setItem("childId", id);
    setChildId(id);
  }

  function setAccountGender(gender) {
    setUser((currentUser) => {
      const updatedUser = { ...currentUser, gender };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return updatedUser;
    });
  }

  // The JWT does not carry a role, so the admin UI gate is confirmed against
  // an admin-only endpoint. Client-side user data is never trusted for this.
  async function verifyAdminAccess(tokenToCheck, userData) {
    if (!tokenToCheck || userData?.role !== "ADMIN") {
      setIsAdmin(false);
      return false;
    }

    setAdminLoading(true);
    try {
      await getAdminMetrics(tokenToCheck);
      setIsAdmin(true);
      return true;
    } catch {
      setIsAdmin(false);
      return false;
    } finally {
      setAdminLoading(false);
    }
  }

  function storeAuthCookie(data) {
    const isAdminLogin = data?.user?.role === "ADMIN";

    setCookie("waliyy_user", data.token, {
      path: "/",
      maxAge: 3600 * 24 * 1, // 1 day
      secure: window.location.protocol === "https:",
      sameSite: "Lax",
    });
    // Make the new token available to the route guards immediately. Waiting for
    // the cookie effect lets /admin redirect back to /login before the session
    // is actually recognised.
    setToken(data.token);
    setIsAdmin(false);
    if (isAdminLogin) {
      // Hold the admin route until the admin-only metrics check has resolved.
      setAdminLoading(true);
    }
    localStorage.setItem("user", JSON.stringify(data.user));
    const singleChildList = data.children ? data.children.slice(0, 1) : [];
    localStorage.setItem("children", JSON.stringify(singleChildList)); // 🆕 Persist only the first child profile
    
    // Set default childId to the first child's ID if it exists
    if (singleChildList.length > 0) {
      const id = singleChildList[0].id || singleChildList[0]._id;
      localStorage.setItem("childId", id);
      setChildId(id);
    }
    
    setUser(data.user);
    setData(data);
    setIsLoggedIn(true);
  }

  async function logOut() {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    const tokenToRevoke = token || cookies.waliyy_user;

    // Best-effort server-side revocation; local logout must always proceed.
    if (tokenToRevoke) {
      try {
        await logoutFunc(tokenToRevoke);
      } catch {
        // Already invalid/expired sessions are expected to fail here.
      }
    }

    removeCookie("waliyy_user", { path: "/" });
    APP_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    setToken("");
    setUser(null);
    setData({});
    setChildId("");
    setActivePlan(null);
    setIsAdmin(false);
    setIsLoggedIn(false);
    loggingOutRef.current = false;
  }

  useEffect(() => {
    const initAuth = () => {
      const storedToken = cookies.waliyy_user;
      const decodedToken = storedToken ? decodeToken(storedToken) : null;
      const isExpired =
        decodedToken?.exp && decodedToken.exp < Date.now() / 1000;

      if (storedToken && isExpired) {
        logOut();
        setAuthLoading(false);
        return;
      }

      if (storedToken) {
        setToken(storedToken);
        setIsLoggedIn(true);
        const userData = safeJsonParse(localStorage.getItem("user"), null);
        const childrenData = safeJsonParse(localStorage.getItem("children"), []);
        setUser(userData);
        setData((prev) => ({ ...prev, children: childrenData })); // 🆕 Set children in data

        // Initialize childId from localStorage if not already set
        const storedChildId = localStorage.getItem("childId");
        if (storedChildId && storedChildId !== "undefined" && storedChildId !== "null") {
          setChildId(storedChildId);
        } else if (childrenData && childrenData.length > 0) {
          const id = childrenData[0].id || childrenData[0]._id;
          localStorage.setItem("childId", id);
          setChildId(id);
        }
      }
      setAuthLoading(false);
    };

    initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cookies.waliyy_user]);

  useEffect(() => {
    const fetchActivePlan = async () => {
      if (token) {
        try {
          const res = await getCurrentPlan(token);
          setActivePlan(res?.data);
        } catch (err) {
          console.warn(
            "Active plan check failed:",
            err?.response?.status || "client",
            err?.response?.data?.message || err?.message || "Unknown error"
          );
          setActivePlan(null);
        }
      }
    };
    fetchActivePlan();
  }, [token]);

  // Recheck admin access when the token/user identity changes.
  useEffect(() => {
    if (!token || !user) {
      setIsAdmin(false);
      return;
    }
    verifyAdminAccess(token, user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.id, user?.role]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        token,
        storeAuthCookie,
        logOut,
        data,
        setData,
        childId,
        handleChildId,
        setAccountGender,
        authLoading,
        activePlan,
        setActivePlan,
        isAdmin,
        adminLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  return useContext(AuthContext);
};
