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
import {
  CURRENCY_SYMBOLS,
  SUBSCRIPTION_FEATURES,
  NIKAH_PASS_NAME,
  NIKAH_PASS_DESCRIPTION,
  NIKAH_PASS_FIRST_1000_LIMIT,
  PAYMENT_PROVIDER,
  formatMoney,
  getSafePaymentUrl,
  buildPriceVariants,
} from '../utils/pricing.js';

const PriceRow = ({ variant, selected, onSelect }) => (
  <button
    type="button"
    data-currency={variant.currency}
    aria-pressed={selected}
    onClick={() => onSelect(variant.currency)}
    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
      selected
        ? 'border-[#7E3FF2] bg-[#F3EBFF] shadow-sm'
        : 'border-[#E5E0F0] bg-white hover:border-[#BA9FFE]'
    }`}
  >
    <span className="flex items-center gap-3">
      <span
        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
          selected ? 'border-[#7E3FF2] bg-[#7E3FF2]' : 'border-[#D0D5DD]'
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
      <span className="text-base font-extrabold text-[#2D133A] w-7 text-left">
        {CURRENCY_SYMBOLS[variant.currency]}
      </span>
    </span>
    <span className="flex flex-col items-end leading-tight">
      {variant.isDiscounted && (
        <span className="text-xs font-semibold text-[#98A2B3] line-through">
          {formatMoney(variant.currency, variant.originalAmount)}
        </span>
      )}
      <span className="text-lg font-extrabold text-[#2D133A]">
        {formatMoney(variant.currency, variant.amount)}
      </span>
    </span>
  </button>
);

const PlanCard = ({
  plan,
  interval,
  variants,
  selectedCurrency,
  onSelectCurrency,
  onPay,
  isPaying,
  disabled,
  hasLifetime,
  discounted,
  title,
  description,
  isLifetime,
}) => {
  const active = variants.find((v) => v.currency === selectedCurrency) || variants[0];

  return (
    <div
      className={`w-[380px] max-w-full rounded-2xl p-7 shadow-lg flex flex-col ${
        isLifetime
          ? 'bg-gradient-to-br from-[#F3EBFF] to-[#FFF8E8] border-2 border-[#BA9FFE]'
          : interval === 'annual'
            ? 'bg-[#FFFDF8] border-2 border-[#BA9FFE]'
            : 'bg-white border border-[#E5E0F0]'
      }`}
    >
      <div className="text-center">
        <h3 className="flex items-center justify-center gap-2 text-xl font-extrabold text-[#2D133A]">
          {title}
          {!isLifetime && (
            <FaCrown
              className={interval === 'annual' ? 'text-yellow-500' : 'text-gray-400'}
            />
          )}
        </h3>
        <p className="text-xs text-[#667085] mt-2">{description}</p>
        {discounted && (
          <p className="text-xs font-semibold text-[#7E3FF2] mt-2">
            First {NIKAH_PASS_FIRST_1000_LIMIT.toLocaleString()} subscribers offer
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5" role="radiogroup" aria-label="Select display currency">
        {variants.map((variant) => (
          <PriceRow
            key={variant.currency}
            variant={variant}
            selected={variant.currency === active?.currency}
            onSelect={onSelectCurrency}
          />
        ))}
      </div>

      <button
        type="button"
        disabled={disabled || isPaying}
        onClick={() =>
          onPay(plan?._id || plan?.id, active?.currency || 'NGN', interval)
        }
        className={`mt-7 w-full text-white font-semibold disabled:opacity-60 h-12 rounded-lg transition-all duration-300 ${
          isLifetime
            ? 'bg-[#7E3FF2] hover:bg-[#5b20c7]'
            : 'bg-[#BA9FFE] hover:bg-[#a37eff]'
        }`}
      >
        {isPaying
          ? 'Opening checkout…'
          : disabled
            ? `✓ ${NIKAH_PASS_NAME} Active`
            : `Pay ${formatMoney(active?.currency || 'NGN', active?.amount ?? 0)}`}
      </button>
    </div>
  );
};

const PricingPage = () => {
  const [isOpen, setIsOpen] = usePersistedState('isOpen', false);
  const [loading, setLoading] = useState(false);
  const [payingKey, setPayingKey] = useState(null);
  const [plans, setPlans] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState('NGN');
  const { token, activePlan } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const interval = queryParams.get('interval') || 'monthly';

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    const handlePlans = async () => {
      setLoading(true);
      try {
        const res = await getPlans();
        setPlans(res?.data ?? []);
      } catch (error) {
        console.error(error);
        toast.error('Unable to load plans right now.');
      } finally {
        setLoading(false);
      }
    };

    handlePlans();
  }, []);

  const hasLifetime = Boolean(activePlan?.isLifetime || activePlan?.plan?.isLifetime);
  const lifetimePlan = plans?.find(
    (plan) => plan.isLifetime || plan.interval === 'lifetime'
  );
  const periodicPlan = plans?.find(
    (plan) => plan.interval === interval && !plan.isLifetime
  );

  const lifetimeVariants = useMemo(
    () => buildPriceVariants(lifetimePlan, 'lifetime'),
    [lifetimePlan]
  );
  const periodicVariants = useMemo(
    () => buildPriceVariants(periodicPlan, interval),
    [periodicPlan, interval]
  );

  const handlePayment = async (planId, currency, key) => {
    if (hasLifetime) {
      toast.info(`You already have ${NIKAH_PASS_NAME} — no need to subscribe again.`);
      return;
    }
    if (!planId) {
      toast.error('Invalid plan selected.');
      return;
    }
    setPayingKey(key);
    try {
      // Backend converts the selected display currency to NGN kobo and opens
      // Paystack with that amount; the converted Naira price is never shown here.
      const res = await makePayment(
        { provider: PAYMENT_PROVIDER, currency },
        token,
        planId
      );

      const paymentUrl = getSafePaymentUrl(
        res?.data?.data?.authorization_url ||
          res?.data?.paymentLink ||
          res?.data?.authorization_url
      );
      if (!paymentUrl) {
        toast.error('No valid payment checkout URL received. Please try again.');
        return;
      }
      window.location.href = paymentUrl;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Payment failed'));
    } finally {
      setPayingKey(null);
    }
  };

  const discountRemaining = lifetimePlan?.discountRemaining;
  const discountEligible =
    lifetimePlan?.discountEligible !== false &&
    (discountRemaining == null || Number(discountRemaining) > 0);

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
          <div className="pt-[48px] pb-28 lg:pb-[48px] px-4 sm:px-8">
            <div className="flex flex-col items-center justify-center gap-2 text-center px-4 pt-8 pb-10">
              <p className="text-[#BA9FFE] font-bold">Pricing</p>
              <p className="text-[#2D133A] font-bold text-3xl sm:text-4xl">
                You are a step away from finding your future spouse.
              </p>
            </div>

            {/* Shared subscription benefits — listed once above all cards */}
            <section className="max-w-3xl mx-auto mb-12 bg-white rounded-2xl border border-[#E5E0F0] shadow-sm p-6 sm:p-8 text-center">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#2D133A]">
                Do More Than Just Browse!
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {SUBSCRIPTION_FEATURES.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <div className="bg-[#dacdff] h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0">
                      <FiCheck className="text-[#2D133A]" />
                    </div>
                    <p className="text-sm text-[#475467] font-medium">{feature}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Interval selection */}
            <div className="flex flex-wrap items-center justify-center gap-3 pb-10">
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
                  {discountEligible && (
                    <p className="text-xs text-[#667085] mt-2">
                      Discounted price for the first {NIKAH_PASS_FIRST_1000_LIMIT.toLocaleString()} subscribers
                      {typeof discountRemaining === 'number'
                        ? ` — ${discountRemaining.toLocaleString()} remaining`
                        : ''}
                      . After that, the regular {NIKAH_PASS_NAME} price applies.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  {lifetimeVariants.length > 0 ? (
                    <PlanCard
                      plan={lifetimePlan}
                      interval="lifetime"
                      variants={lifetimeVariants}
                      selectedCurrency={selectedCurrency}
                      onSelectCurrency={setSelectedCurrency}
                      onPay={handlePayment}
                      isPaying={payingKey === 'lifetime'}
                      disabled={hasLifetime}
                      hasLifetime={hasLifetime}
                      discounted={discountEligible}
                      title={`♾️ ${lifetimePlan?.displayName || NIKAH_PASS_NAME}`}
                      description="One-time payment · Unlimited access until Nikah"
                      isLifetime
                    />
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
                    Select your preferred currency to continue to checkout.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  {periodicVariants.length > 0 ? (
                    <PlanCard
                      plan={periodicPlan}
                      interval={interval}
                      variants={periodicVariants}
                      selectedCurrency={selectedCurrency}
                      onSelectCurrency={setSelectedCurrency}
                      onPay={handlePayment}
                      isPaying={payingKey === interval}
                      disabled={false}
                      hasLifetime={false}
                      discounted={false}
                      title={interval === 'annual' ? 'Gold' : 'Silver'}
                      description={
                        interval === 'annual'
                          ? '12 months of full access · renews until cancelled'
                          : 'Monthly full access · renews until cancelled'
                      }
                    />
                  ) : (
                    <p className="text-[#667085] text-center py-8">
                      No plans available for this interval.
                    </p>
                  )}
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
