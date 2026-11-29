import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import SidebarComponent from '../components/sidebar/Sidebar';
import { FiCheck } from 'react-icons/fi';
import { FaCrown } from 'react-icons/fa';
import { usePersistedState } from '../utils.js';
import MobileNav from '../components/sidebar/MobileBottomNav.js';
import { getPlans, makePayment } from '../services/index.js';
import { useAuthContext } from '../context/AuthContext.js';
import Loader from '../components/Loader.js';
import Navigation from '../components/sidebar/Navigation.js';

const currencySymbol = (currency) =>
  currency === 'USD' ? '$' : currency === 'GBP' ? '£' : '₦';

const PricingPage = () => {
  const [isOpen, setIsOpen] = usePersistedState('isOpen', false);
  const [loading, setLoading] = useState(false);
  // const [count, setCount] = useState(false);
  const [plans, setPlans] = useState([]);
  const { token, activePlan } = useAuthContext();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const interval = queryParams.get('interval') || 'annual'; // default to annual if not specified

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handlePlans = async () => {
      setLoading(true);
      try {
        const res = await getPlans();
        setPlans(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    handlePlans();
  }, []);

  //   useEffect(() => {
  //       const showCounter = async () => {
  //         setLoading(true);
  //         try {
  //           const data = await getUsersCount();
  //           setCount(data.data);
  //         } catch (error) {
  //           toast.error(error.response.data.message);
  //         } finally {
  //           setLoading(false);
  //         }
  //       };
  //       showCounter();
  //     }, []);

  // const newCount = 200 - count;

  const hasLifetime = Boolean(activePlan?.isLifetime || activePlan?.plan?.isLifetime);
  const lifetimePlan = plans?.find(
    (plan) => plan.isLifetime || plan.interval === 'lifetime'
  );

  const handlePayment = async (provider, planId) => {
    if (hasLifetime) {
      toast.info('You already have lifetime access — no need to subscribe again.');
      return;
    }
    setLoading(true);
    try {
      const res = await makePayment(
        {
          provider: provider,
        },
        token,
        planId
      );

      localStorage.setItem('selectedOrderId', res.data.id);

      window.location.href = res?.data?.data?.authorization_url;
      // : res?.data?.paymentLink;
    } catch (error) {
      toast.error(error.response.data.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row">
      <SidebarComponent isOpen={isOpen} toggleMenu={toggleMenu} />
      <main
        className={`${isOpen ? 'ml-0 sm:ml-[100px]' : 'ml-0 sm:ml-[280px]'
          } flex-1 overflow-y-auto transition-all duration-300 bg-[#d4c4fb1d]`}
      >
        <Navigation />
        {loading ? (
          <Loader />
        ) : (
          <div className="py-[64px] px-8">
            <div className="flex flex-col items-center justify-center gap-2 text-center px-8 pt-8 pb-[64px]">
              <p className="text-[#BA9FFE] font-bold">Pricing</p>
              <p className="text-[#2D133A] font-bold text-4xl">
                You are a step away from finding your future spouse.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-8">
              {lifetimePlan && (
                <div className="relative w-[400px] bg-gradient-to-br from-[#F3EBFF] to-[#FFF8E8] border-2 border-[#BA9FFE] rounded-2xl p-8 shadow-lg">
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 bg-[#7E3FF2] text-white text-[10px] font-black tracking-wide px-2.5 py-1 rounded-full">
                    ⚡ LAUNCH BONUS · {lifetimePlan.discountPercent || 50}% OFF
                  </span>

                  <div className="flex flex-col gap-1 pt-4">
                    <h3 className="text-2xl font-bold text-[#2D133A]">♾️ Lifetime Plan</h3>
                    <p className="text-sm text-[#667085]">Pay once. Never subscribe again.</p>

                    <div className="mt-4">
                      {!!lifetimePlan.originalAmount && (
                        <p className="text-lg font-semibold text-[#98A2B3] line-through">
                          {currencySymbol(lifetimePlan.currency)}
                          {Number(lifetimePlan.originalAmount).toLocaleString()}
                        </p>
                      )}
                      <div className="flex items-center gap-3">
                        <p className="text-4xl font-extrabold text-[#2D133A]">
                          {currencySymbol(lifetimePlan.currency)}
                          {Number(lifetimePlan.amount).toLocaleString()}
                        </p>
                        <span className="bg-[#DCFCE7] text-[#15803D] text-xs font-bold px-2 py-1 rounded-full">
                          SAVE {lifetimePlan.discountPercent || 50}%
                        </span>
                      </div>
                      <p className="text-xs text-[#667085] mt-1">
                        one-time payment · no renewal · never expires
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col pt-8 pb-6 gap-4">
                    {(lifetimePlan.planDescription || '')
                      .trim()
                      .split('\n')
                      .filter(Boolean)
                      .map((line, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0">
                            <FiCheck className="text-[#2D133A]" />
                          </div>
                          <p className="text-[#667085]">{line.trim()}</p>
                        </div>
                      ))}
                  </div>

                  <button
                    disabled={hasLifetime || loading}
                    onClick={() => handlePayment('paystack', lifetimePlan._id)}
                    className="w-full text-white font-semibold bg-[#7E3FF2] hover:bg-[#5b20c7] disabled:opacity-60 h-12 rounded-lg transition-all duration-300"
                  >
                    {hasLifetime ? '✓ Lifetime Active' : 'Get Lifetime Access'}
                  </button>
                  {!!lifetimePlan.originalAmount && (
                    <p className="text-center text-xs text-[#667085] mt-3">
                      Launch offer: {lifetimePlan.discountPercent || 50}% off the{' '}
                      {currencySymbol(lifetimePlan.currency)}
                      {Number(lifetimePlan.originalAmount).toLocaleString()} price. Pay once and you
                      will never be asked to subscribe again.
                    </p>
                  )}
                </div>
              )}

              <div className="w-[400px] bg-[#F9FAFB] rounded-lg p-8">
                <div className="flex flex-col gap-2 items-center">
                  <p className="text-xl text-[#2D133A] font-bold">Free plan</p>
                  <p className="text-4xl text-[#2D133A] font-bold">₦0/annum</p>
                  <p className="text-[#667085]">Limited to browsing only.</p>
                </div>

                <div className="flex flex-col pt-8 pb-10 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center">
                      <FiCheck className="text-[#2D133A]" />
                    </div>
                    <p className="text-[#667085]">View profiles</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center">
                      <FiCheck className="text-[#2D133A]" />
                    </div>
                    <p className="text-[#667085]">Receive likes from others</p>
                  </div>
                </div>

                <button
                  disabled
                  className="w-full border text-[#2D133A] font-semibold border-[#2D133A] h-12 rounded-lg"
                >
                  Current Plan
                </button>
              </div>

              {plans
                ?.filter((plan) => {
                  return plan.interval === interval;
                })
                .map((plan, index) => (
                  <div
                    className="w-[400px] bg-[#F9FAFB] rounded-lg p-8"
                    key={index}
                  >
                    <div className="flex flex-col gap-2 items-center">
                      <h3 className="flex items-center justify-center gap-2 text-2xl font-bold text-[#2D133A] mb-2">
                        {interval === 'annual' ? 'Gold' : 'Silver'}
                        <FaCrown className={interval === 'annual' ? 'text-yellow-500' : 'text-gray-400'} />
                      </h3>
                      <div className="flex flex-col items-center">
                        <p className="text-4xl text-[#2D133A] font-bold">
                          {plan.currency === 'NGN'
                            ? '₦'
                            : plan.currency === 'USD'
                              ? '$'
                              : '£'}
                          {Number(plan.amount).toLocaleString()}/{interval === 'annual' ? 'annum' : 'month'}
                        </p>
                      </div>

                      <p className="text-[#667085]">
                        Do so much more than just browsing.
                      </p>
                    </div>

                    <div className="flex flex-col pt-8 pb-10 gap-4">
                      {plan.planDescription
                        .trim()
                        .split('\n')
                        .map((line, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center">
                              <FiCheck className="text-[#2D133A]" />
                            </div>
                            <p className="text-[#667085]">{line.trim()}</p>
                          </div>
                        ))}
                    </div>

                    <button
                      className="w-full text-white font-semibold hover:bg-[#a37eff] bg-[#BA9FFE] h-12 rounded-lg transition-all duration-300"
                      onClick={() =>
                        handlePayment(
                          'paystack',
                          plan?._id
                        )
                      }
                    >
                      Get Started
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
};

export default PricingPage;
