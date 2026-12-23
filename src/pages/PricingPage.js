import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import SidebarComponent from '../components/sidebar/Sidebar';
import { FiCheck } from 'react-icons/fi';
import { FaCrown } from 'react-icons/fa';
import { getErrorMessage, usePersistedState } from '../utils.js';
import MobileNav from '../components/sidebar/MobileBottomNav.js';
import { getPlans, makePayment } from '../services/index.js';
import { useAuthContext } from '../context/AuthContext.js';
import Loader from '../components/Loader.js';
import Navigation from '../components/sidebar/Navigation.js';

const currencySymbol = (currency) =>
  currency === 'USD' ? '$' : currency === 'GBP' ? '£' : '₦';

const CURRENCY_ORDER = ['NGN', 'GBP', 'USD'];

const NIKAH_PASS_NAME = 'Nikah Pass';
const NIKAH_PASS_DESCRIPTION =
  'Make one payment and enjoy unlimited access until Nikah.';

const nikahPassBullets = (description) =>
  String(description || '')
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line && !/lifetime/i.test(line) && line !== NIKAH_PASS_DESCRIPTION
    );

const formatMoney = (currency, amount) =>
  `${currencySymbol(currency)}${Number(amount).toLocaleString()}`;

// Prefer the API's currency-specific original price. For older records that
// only carry the discounted amount, rebuild it from the launch discount.
const resolveOriginalAmount = (amount, originalAmount, discountPercent) => {
  if (originalAmount !== null && originalAmount !== undefined) {
    return Number(originalAmount);
  }
  const discount = Number(discountPercent) || 0;
  const safeAmount = Number(amount) || 0;
  if (discount > 0 && discount < 100) {
    return safeAmount / (1 - discount / 100);
  }
  return safeAmount;
};

const PAYMENT_HOSTS = ['paystack.com', 'paypal.com', 'flutterwave.com'];

// Never navigate the top-level window to an unvalidated server-provided URL.
const getSafePaymentUrl = (value) => {
  if (typeof value !== 'string') return null;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    const trusted = PAYMENT_HOSTS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    );
    return parsed.protocol === 'https:' && trusted ? parsed.toString() : null;
  } catch {
    return null;
  }
};

const PricingPage = () => {
  const [isOpen, setIsOpen] = usePersistedState('isOpen', false);
  const [loading, setLoading] = useState(false);
  // const [count, setCount] = useState(false);
  const [plans, setPlans] = useState([]);
  const { token, activePlan } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const interval = queryParams.get('interval') || 'monthly'; // default to monthly if not specified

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

  // The lifetime offer is one product with a price per currency. Show each
  // currency as its own card, exactly like the annual/monthly plans, while all
  // cards share the same canonical plan id for checkout.
  const lifetimeVariants = useMemo(() => {
    if (!lifetimePlan) return [];
    const prices = lifetimePlan.prices;
    const currencies =
      prices && typeof prices === 'object'
        ? CURRENCY_ORDER.filter((currency) => prices[currency]?.amount != null)
        : [lifetimePlan.currency];

    return currencies.map((currency) => ({
      key: `${lifetimePlan._id || 'lifetime'}-${currency}`,
      planId: lifetimePlan._id,
      currency,
      amount: prices?.[currency]?.amount ?? lifetimePlan.amount,
      originalAmount: resolveOriginalAmount(
        prices?.[currency]?.amount ?? lifetimePlan.amount,
        prices?.[currency]?.originalAmount,
        lifetimePlan.discountPercent
      ),
      discountPercent: lifetimePlan.discountPercent || 50,
      planDescription: lifetimePlan.planDescription,
      displayName: lifetimePlan.displayName,
      displayDescription: lifetimePlan.displayDescription,
      isCanonical: currency === lifetimePlan.currency,
    }));
  }, [lifetimePlan]);

  const handlePayment = async (provider, planId, currency) => {
    if (hasLifetime) {
      toast.info(`You already have ${NIKAH_PASS_NAME} — no need to subscribe again.`);
      return;
    }
    setLoading(true);
    try {
      const res = await makePayment(
        {
          provider: provider,
          currency: currency,
        },
        token,
        planId
      );

      const paymentUrl = getSafePaymentUrl(res?.data?.data?.authorization_url);
      if (!paymentUrl) {
        toast.error('No valid payment checkout URL received. Please try again.');
        return;
      }

      if (res?.data?.id) {
        localStorage.setItem('selectedOrderId', res.data.id);
      }
      window.location.href = paymentUrl;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Payment failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <SidebarComponent isOpen={isOpen} toggleMenu={toggleMenu} />
      <main
        className={`${isOpen ? 'ml-0 lg:ml-[100px]' : 'ml-0 lg:ml-[280px]'
          } w-full min-w-0 flex-1 overflow-y-auto transition-all duration-300 bg-[#d4c4fb1d]`}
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

            {/* Monthly, annual and one-time lifetime are separate sections */}
            <div className="flex flex-wrap items-center justify-center gap-3 pb-12">
              {[
                { key: 'monthly', label: '📆 Monthly' },
                { key: 'annual', label: '📅 Annual' },
                { key: 'lifetime', label: `♾️ ${NIKAH_PASS_NAME}` },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(`/pricing?interval=${key}`)}
                  className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 border-2 ${
                    interval === key
                      ? 'bg-[#2D133A] text-white border-[#2D133A] shadow-lg'
                      : 'bg-white text-[#2D133A] border-[#E5E0F0] hover:border-[#BA9FFE]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {interval === 'lifetime' ? (
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-extrabold text-[#2D133A]">
                    {lifetimePlan?.displayName || NIKAH_PASS_NAME}
                  </h2>
                  <p className="text-sm text-[#667085] mt-1">
                    {lifetimePlan?.displayDescription || NIKAH_PASS_DESCRIPTION}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-8">
                  {lifetimeVariants.length > 0 ? (
                    lifetimeVariants.map((variant) => (
                <div
                  key={variant.key}
                  className="relative w-[400px] bg-gradient-to-br from-[#F3EBFF] to-[#FFF8E8] border-2 border-[#BA9FFE] rounded-2xl p-8 shadow-lg"
                >
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 bg-[#7E3FF2] text-white text-[10px] font-black tracking-wide px-2.5 py-1 rounded-full">
                    ⚡ LAUNCH BONUS · {variant.discountPercent}% OFF
                  </span>

                  <div className="flex flex-col gap-1 pt-4">
                    <h3 className="text-2xl font-bold text-[#2D133A]">♾️ {variant.displayName || NIKAH_PASS_NAME}</h3>

                    <div className="mt-4">
                      <p className="text-base font-semibold text-[#98A2B3] line-through">
                        {formatMoney(variant.currency, variant.originalAmount || 50000)}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="text-4xl font-extrabold text-[#2D133A]">
                          {formatMoney(variant.currency, variant.amount)}
                        </p>
                        <span className="bg-[#DCFCE7] text-[#15803D] text-xs font-bold px-2 py-1 rounded-full">
                          SAVE {variant.discountPercent}%
                        </span>
                      </div>
                      <p className="text-xs text-[#667085] mt-1">
                        {variant.displayDescription || NIKAH_PASS_DESCRIPTION}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col pt-8 pb-6 gap-4">
                    {nikahPassBullets(variant.planDescription).map((line, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0">
                          <FiCheck className="text-[#2D133A]" />
                        </div>
                        <p className="text-[#667085]">{line}</p>
                      </div>
                    ))}
                  </div>

                  <button
                    disabled={hasLifetime || loading}
                    onClick={() =>
                      handlePayment('paystack', variant.planId, variant.currency)
                    }
                    className="w-full text-white font-semibold bg-[#7E3FF2] hover:bg-[#5b20c7] disabled:opacity-60 h-12 rounded-lg transition-all duration-300"
                  >
                    {hasLifetime ? `✓ ${NIKAH_PASS_NAME} Active` : `Get ${NIKAH_PASS_NAME}`}
                  </button>
                  <p className="text-center text-xs text-[#667085] mt-3">
                    This launch offer gives you {variant.discountPercent}% off the original price of{' '}
                    {formatMoney(variant.currency, variant.originalAmount)}.
                  </p>
                </div>
                    ))
                  ) : (
                    <p className="text-[#667085] text-center py-8">
                      The {NIKAH_PASS_NAME} is unavailable right now. Please check
                      back soon.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-extrabold text-[#2D133A]">
                    {interval === 'annual' ? 'Annual plans' : 'Monthly plans'}
                  </h2>
                  <p className="text-sm text-[#667085] mt-1">
                    Choose the currency that works for you.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-8">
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
                          plan?._id,
                          plan?.currency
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
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
};

export default PricingPage;
