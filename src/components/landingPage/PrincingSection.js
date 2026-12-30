import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCrown } from 'react-icons/fa';
import { FiCheck } from 'react-icons/fi';
import {
  SUBSCRIPTION_FEATURES,
  FIXED_PRICES,
  CURRENCY_ORDER,
  CURRENCY_SYMBOLS,
  formatMoney,
} from '../../utils/pricing.js';

export default function PricingSection() {
  const [interval, setInterval] = useState('monthly');
  const [selectedCurrency, setSelectedCurrency] = useState('NGN');

  return (
    <section className="py-24 px-4 bg-gradient-to-b from-[#f8f4ff] to-white">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-8 text-[#2D133A]">
          Our Pricing Plans
        </h2>

        {/* Shared benefits — listed once above the card */}
        <div className="max-w-3xl mx-auto mb-12 bg-white rounded-2xl border border-[#e9defe] shadow-sm p-6 sm:p-8">
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#2D133A]">
            Do More Than Just Browse!
          </h3>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {SUBSCRIPTION_FEATURES.map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <div className="bg-[#f0e9ff] h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiCheck className="text-[#6d28d9] w-3 h-3" />
                </div>
                <p className="text-[#2D133A] text-sm font-medium">{feature}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Toggle Switch */}
        <div className="flex justify-center items-center gap-4 mb-12">
          <span className={`text-sm font-medium ${interval === 'monthly' ? 'text-[#2D133A]' : 'text-gray-500'}`}>
            Monthly
          </span>
          <button
            type="button"
            aria-label="Toggle monthly or annual pricing"
            onClick={() => setInterval(interval === 'annual' ? 'monthly' : 'annual')}
            className="relative w-14 h-7 bg-[#BA9FFE] rounded-full p-1 transition-colors duration-300 focus:outline-none"
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${interval === 'annual' ? 'translate-x-7' : 'translate-x-0'
                }`}
            />
          </button>
          <span className={`text-sm font-medium ${interval === 'annual' ? 'text-[#2D133A]' : 'text-gray-500'}`}>
            Annual
          </span>
        </div>

        {/* One card per plan with all four prices in canonical order */}
        <div className="flex justify-center">
          <div className="w-[380px] max-w-full bg-white rounded-2xl shadow-lg p-7 border-2 border-[#e9defe]">
            <h3 className="flex items-center justify-center gap-2 text-xl font-bold text-[#2D133A] mb-1">
              {interval === 'annual' ? 'Gold' : 'Silver'}
              <FaCrown
                className={interval === 'annual' ? 'text-yellow-500' : 'text-gray-400'}
              />
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              {interval === 'annual' ? '12 months of full access' : 'Monthly full access'}
            </p>

            <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Select display currency">
              {CURRENCY_ORDER.map((currency) => {
                const selected = currency === selectedCurrency;
                return (
                  <button
                    key={currency}
                    type="button"
                    data-currency={currency}
                    aria-pressed={selected}
                    onClick={() => setSelectedCurrency(currency)}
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
                        {CURRENCY_SYMBOLS[currency]}
                      </span>
                    </span>
                    <span className="text-lg font-extrabold text-[#2D133A]">
                      {formatMoney(currency, FIXED_PRICES[interval][currency])}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              to={`/pricing?interval=${interval}`}
              className="mt-7 w-full flex items-center justify-center text-white font-semibold h-12 rounded-lg bg-[#BA9FFE] hover:bg-[#a37eff] transition-all duration-300"
            >
              Continue with {selectedCurrency}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
