import React, { useState, useEffect, useCallback } from "react";
import { useLocation, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaFilter } from "react-icons/fa";
import ProfileDirectoryView from "../components/ProfileDirectoryView.js";
import { useAuthContext } from "../context/AuthContext.js";
import { getRecommedations, verifyPromoPayment } from "../services";

const Dashboard = () => {
  const [preferencesNotSet, setPreferencesNotSet] = useState(false);
  const { token } = useAuthContext();
  const childId = localStorage?.getItem("childId");
  const location = useLocation();

  const fetchRecommendations = useCallback(
    async (page, limit, search = "") => {
      const res = await getRecommedations(childId, token, page, limit, search);
      const items = res?.data?.recommendations || [];
      const total = res?.data?.totalCount ?? items.length;
      if (!search) {
        setPreferencesNotSet(res?.data?.preferencesNotSet === true);
      }
      return { items, total };
    },
    [childId, token]
  );

  // Verify a returned Paystack promo payment (fallback in case the webhook
  // is delayed or cannot reach the server) and activate the subscription.
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const reference = searchParams.get("reference") || searchParams.get("trxref");
    if (!reference || !token) return;

    let cancelled = false;
    let shouldReload = false;

    const cleanUrl = () => {
      const url = new URL(window.location.href);
      url.searchParams.delete("reference");
      url.searchParams.delete("trxref");
      window.history.replaceState({}, "", url.toString());
    };

    verifyPromoPayment(reference, token)
      .then((res) => {
        if (cancelled) return;
        if (res?.data?.activated || res?.data?.alreadyActive) {
          shouldReload = true;
          cleanUrl();
          toast.success("Payment confirmed! Your account is now active.");
        }
      })
      .catch(() => {
        if (cancelled) return;
        toast.error("Payment could not be verified. Your account may still be activated shortly.");
      })
      .finally(() => {
        if (cancelled) return;
        if (shouldReload) {
          window.location.reload();
        } else {
          cleanUrl();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [location.search, token]);

  return (
    <ProfileDirectoryView
      title="Recommended Profiles"
      subtitle="Matches tailored to your preferences"
      pageStorageKey="dashboardPage"
      orderStorageKey="dashboard_recommendations_order"
      nounPlural="recommendations"
      emptySearchMessage="No recommendations found matching your search"
      emptyListMessage="No recommendations available yet. Try adjusting your preferences."
      cardState="dashboard"
      fetchPage={fetchRecommendations}
      renderBanner={({ loading }) =>
        preferencesNotSet && !loading ? (
          <div className="mx-4 sm:mx-8 my-3 rounded-xl bg-[#BA9FFE]/15 border border-[#BA9FFE]/60 text-[#2D133A] px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-[#2D133A] text-[#BA9FFE] flex items-center justify-center flex-shrink-0">
                <FaFilter />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base">
                  Set your preferences to filter profiles to your taste
                </p>
                <p className="text-xs sm:text-sm text-[#665e6b] mt-0.5">
                  You're currently seeing general recommendations. Set your criteria for more tailored matches.
                </p>
              </div>
            </div>
            <Link
              to="/filter"
              className="flex-shrink-0 self-start sm:self-auto px-4 py-2 bg-[#2D133A] hover:bg-[#4A2A63] text-white text-sm font-bold rounded-lg shadow transition-colors"
            >
              Set Preferences
            </Link>
          </div>
        ) : null
      }
    />
  );
};

export default Dashboard;
