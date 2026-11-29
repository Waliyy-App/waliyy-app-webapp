import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import CustomTabPanel from '../../common/CustomTabPanel';
import BillingHistory from './billings/BillingHistory';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import { Link } from 'react-router-dom';
import { getSubHistory, getCurrentPlan } from '../../services';
import { useAuthContext } from '../../context/AuthContext';
import { toCurrency } from '../../utils.js';

const Billing = ({ value }) => {
  const [hasSubscription, setHasSubscription] = useState(false);
  const [activePlan, setActivePlan] = useState(null);
  const { token } = useAuthContext();

useEffect(() => {
  const getHistory = async () => {
    try {
      const res = await getSubHistory(token);
      setHasSubscription(res?.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Error fetching history");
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
      setActivePlan(res?.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Error fetching active plan");
    }
  };

  if (token) {
    getActivePlan();
  }
}, [token]);


  return (
    <CustomTabPanel value={value} index={1} className="w-full">
      <div className="mb-16 px-0 sm:px-8 pt-6 w-100">
        <p className="font-medium text-lg text-[#2D133A]">Account Plan</p>

        <div className="flex flex-col-reverse sm:flex-row p-6 text-[#2D133A] justify-between w-full sm:w-3/5 shadow rounded-xl my-4 mb-10 gap-6">
          <div className="flex flex-col gap-2 ">
            <p className="font-semibold">
              {!activePlan
                ? 'Free Plan'
                : activePlan?.isLifetime || activePlan?.plan?.isLifetime
                  ? 'Lifetime Plan — Active'
                  : activePlan?.promoType
                    ? 'September Promo — Active'
                    : activePlan?.plan?.planName}
            </p>
            <p className="text-sm">
              {!activePlan
                ? 'Our most popular plan.'
                : activePlan?.isLifetime || activePlan?.plan?.isLifetime
                  ? 'One payment. No renewal. Never expires.'
                  : activePlan?.promoType
                    ? '3-Month Access'
                    : ''}
            </p>
            {(activePlan?.isLifetime || activePlan?.plan?.isLifetime) && (
              <div className="flex flex-col gap-1 text-sm mt-2">
                <p><strong>Lifetime Access</strong></p>
                <p className="text-[#667085]">Paid once. No subscription, no renewal, no expiry.</p>
              </div>
            )}
            {activePlan?.promoType && (
              <div className="flex flex-col gap-1 text-sm mt-2">
                <p><strong>3-Month Access</strong></p>
                <p><strong>Expires:</strong> <span className="text-[#667085]">{new Date(activePlan.expiresAt).toLocaleDateString()}</span></p>
              </div>
            )}
            {!activePlan && (
              <Link to="/pricing" className="mt-8 font-semibold text-[#BA9FFE]">
                Upgrade Plan <ArrowOutwardIcon />
              </Link>
            )}
          </div>

          <div className="font-semibold text-4xl">
            {!activePlan
              ? '₦0'
              : activePlan?.isLifetime || activePlan?.plan?.isLifetime
                ? (
                  <>
                    <span className="text-lg text-[#98A2B3] line-through mr-2">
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
            <span className="text-sm">
              {activePlan?.isLifetime || activePlan?.plan?.isLifetime
                ? 'one-time'
                : activePlan?.promoType
                  ? 'for 3 months'
                  : 'per annum'}
            </span>
          </div>
        </div>

        <p className="font-medium text-lg text-[#2D133A]">Billing History</p>

        <div className="my-8 w-full">
          {hasSubscription?.length ? (
            <div className="flex flex-col gap-y-5">
              {hasSubscription?.map((item, i) => (
                <BillingHistory key={i + 1} data={item} />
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
