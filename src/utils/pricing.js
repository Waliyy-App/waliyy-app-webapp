/**
 * Canonical WaliyyApp pricing constants.
 *
 * Amounts are in major currency units, matching the API's `/plans` response.
 * Display order is always NGN, USD, GBP, EUR (₦, $, £, €).
 *
 * Paystack conversion method: the selected display-currency price is converted
 * to NGN by the backend before opening the Paystack modal. The converted Naira
 * amount is never shown on the website.
 */
export const CURRENCY_ORDER = ['NGN', 'USD', 'GBP', 'EUR'];

export const CURRENCY_SYMBOLS = {
  NGN: '₦',
  USD: '$',
  GBP: '£',
  EUR: '€',
};

export const FIXED_PRICES = {
  monthly: { NGN: 5000, USD: 10, GBP: 7.5, EUR: 9 },
  annual: { NGN: 100000, USD: 100, GBP: 75, EUR: 90 },
  lifetime: { NGN: 200000, USD: 200, GBP: 150, EUR: 180 },
};

export const NIKAH_PASS_NAME = 'Nikah Pass';
export const NIKAH_PASS_DESCRIPTION =
  'Make one payment and enjoy unlimited access until Nikah.';

export const NIKAH_PASS_FIRST_1000_LIMIT = 1000;
export const NIKAH_PASS_FIRST_1000_PRICES = {
  NGN: 50000,
  USD: 65,
  GBP: 50,
  EUR: 60,
};

export const SUBSCRIPTION_FEATURES = [
  'View Profiles',
  'Receive Likes From Others',
  'Like Other Profiles',
  'Make Matches',
  'Cancel Matches',
];

export const PAYMENT_HOSTS = ['paystack.com'];
export const PAYMENT_PROVIDER = 'paystack';

export const currencySymbol = (currency) => CURRENCY_SYMBOLS[currency] || '';

export const formatMoney = (currency, amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return `${currencySymbol(currency)}0`;
  const formatted = Number.isInteger(value)
    ? value.toLocaleString()
    : value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `${currencySymbol(currency)}${formatted}`;
};

export const getSafePaymentUrl = (value) => {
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

/**
 * Build canonical-order price variants using the fixed price table.
 *
 * The displayed prices are always the canonical fixed prices, never stale
 * database plan amounts from an older API deployment. Backend discount
 * eligibility (from `/plans/discount-status`) decides between regular and
 * first-1,000 Nikah Pass pricing.
 */
export const buildPriceVariants = (plan, fallbackInterval) => {
  if (!plan) return [];
  const interval = fallbackInterval || plan.interval || 'monthly';
  const priceTable = FIXED_PRICES[interval] || FIXED_PRICES.monthly;
  const discounted =
    interval === 'lifetime' &&
    plan.discountEligible !== false &&
    (plan.discountRemaining == null || Number(plan.discountRemaining) > 0);

  return CURRENCY_ORDER.map((currency) => {
    const amount = discounted
      ? NIKAH_PASS_FIRST_1000_PRICES[currency]
      : priceTable[currency];
    const originalAmount = discounted ? FIXED_PRICES.lifetime[currency] : null;
    return {
      ...plan,
      key: `${plan._id || plan.id || 'plan'}-${currency}`,
      currency,
      amount,
      originalAmount,
      isDiscounted: originalAmount != null,
      discountLimit: plan.discountLimit ?? NIKAH_PASS_FIRST_1000_LIMIT,
      discountRemaining: plan.discountRemaining,
      discountEligible: discounted,
    };
  });
};
