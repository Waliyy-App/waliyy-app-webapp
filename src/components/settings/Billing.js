import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import CustomTabPanel from '../../common/CustomTabPanel';
import BillingHistory from './billings/BillingHistory';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import { Link } from 'react-router-dom';
import { getSubHistory, getCurrentPlan } from '../../services';
import { useAuthContext } from '../../context/AuthContext';
import { getErrorMessage, toCurrency } from '../../utils.js';

const formatExpiry = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString();
};

const Billing = ({ value }) => {
  const [hasSubscription, setHasSubscription] = useState(false);
  const [activePlan, setActivePlan] = useState(null);
  const { token } = useAuthContext();

  useEffect(() => {
    const getHistory = async () => {
      try {
        const res = await getSubHistory(token);
        setHasSubscription(res?.data ?? res ?? false);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Error fetching history'));
      }
    };

    if (token) {
      getHistory();
    }
  }, [token]);

  useEffect(() => {
    const getActivePlan = async () => {
      try {
        const res = await getCurrentPlan(token);
        setActivePlan(res?.data ?? res ?? null);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Error fetching active plan'));
      }
    };

    if (token) {
      getActivePlan();
    }
  }, [token]);

  const isLifetime = Boolean(activePlan?.isLifetime || activePlan?.plan?.isLifetime);

  return (
    <CustomTabPanel value={value} index={1} className="w-full min-w-0 max-w-full">
      <div className="mb-16 px-0 sm:px-8 pt-6 w-full min-w-0 max-w-full">
        <p className="font-medium text-lg text-[#2D133A]">Account Plan</p>

        <div className="flex flex-col-reverse lg:flex-row p-5 sm:p-6 text-[#2D133A] justify-between w-full max-w-3xl shadow rounded-xl my-4 mb-10 gap-6">
          <div className="flex flex-col gap-2 min-w-0">
            <p className="font-semibold break-words">
              {!activePlan
                ? 'Free Plan'
                : isLifetime
                  ? 'Lifetime Plan — Active'
                  : activePlan?.promoType
                    ? 'September Promo — Active'
                    : activePlan?.plan?.planName}
            </p>
            <p className="text-sm">
              {!activePlan
                ? 'Our most popular plan.'
                : isLifetime
                  ? 'A single payment gives you full access with no renewal required.'
                  : activePlan?.promoType
                    ? '3-Month Access'
                    : ''}
            </p>
            {isLifetime && (
              <div className="flex flex-col gap-1 text-sm mt-2">
                <p><strong>Lifetime Access</strong></p>
                <p className="text-[#667085]">Your account has lifetime access with no subscription renewals or expiry date.</p>
              </div>
            )}
            {activePlan?.promoType && (
              <div className="flex flex-col gap-1 text-sm mt-2">
                <p><strong>3-Month Access</strong></p>
                <p className="break-words">
                  <strong>Expires:</strong>{' '}
                  <span className="text-[#667085]">{formatExpiry(activePlan.expiresAt)}</span>
                </p>
              </div>
            )}
            {!activePlan && (
              <Link to="/pricing" className="mt-8 font-semibold text-[#BA9FFE]">
                Upgrade Plan <ArrowOutwardIcon />
              </Link>
            )}
          </div>

          <div className="font-semibold text-2xl sm:text-4xl min-w-0 break-words">
            {!activePlan
              ? '₦0'
              : isLifetime
                ? (
                  <>
                    <span className="text-sm sm:text-lg text-[#98A2B3] line-through mr-2">
                      {activePlan?.plan?.originalAmount
                        ? toCurrency(activePlan.plan.originalAmount)
                        : '₦50,000'}
                    </span>
                    {toCurrency(activePlan?.plan?.amount)}
                  </>
                )
                : activePlan?.promoType
                  ? '₦5,000'
                  : toCurrency(activePlan?.plan?.amount)}{' '}
            <span className="text-xs sm:text-sm">
              {isLifetime
                ? 'single payment'
                : activePlan?.promoType
                  ? 'for 3 months'
                  : 'per annum'}
            </span>
          </div>
        </div>

        <p className="font-medium text-lg text-[#2D133A]">Billing History</p>

        <div className="my-8 w-full min-w-0">
          {hasSubscription?.length ? (
            <div className="flex flex-col gap-y-5">
              {hasSubscription.map((item, i) => (
                <BillingHistory key={item?._id || i + 1} data={item} />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center shadow rounded-xl p-6 w-full">
              <p>You have no payment history</p>
            </div>
          )}
        </div>
      </div>
    </CustomTabPanel>
  );
};

export default Billing;
