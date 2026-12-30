import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

export const safeJsonParse = (raw, fallback = null) => {
	if (raw === null || raw === undefined || raw === '') return fallback;
	try {
		return JSON.parse(raw);
	} catch {
		return fallback;
	}
};

export const getErrorMessage = (error, fallback = 'Something went wrong') =>
	error?.response?.data?.message ??
	error?.response?.data?.error ??
	error?.message ??
	fallback;

export const usePersistedState = (key, defaultValue) => {
	// Retrieve the value from storage safely, ignoring malformed JSON.
	const storedValue = safeJsonParse(localStorage.getItem(key), defaultValue);
	const [value, setValue] = useState(storedValue);

	useEffect(() => {
		// Save the value to the cookie storage whenever it changes
		localStorage.setItem(key, JSON.stringify(value));
	}, [key, value]);

	return [value, setValue];
};

export function a11yProps(index) {
	return {
		id: `simple-tab-${index}`,
		"aria-controls": `simple-tabpanel-${index}`,
	};
}

export const isFormCompleted = () => {
	const formStatus = localStorage.getItem("formCompleted");
	return formStatus === "true";
};

export const setFormCompleted = () => {
	localStorage.setItem("formCompleted", "true");
};

export const capitalize = (value) => {
	if (typeof value !== "string" || value.length === 0) return value;

	return value.charAt(0) + value.slice(1).toLowerCase();
};

const CURRENCY_SYMBOLS = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };

export const toCurrency = (number, currency = 'NGN') => {
	if (number === undefined || number === null || Number.isNaN(Number(number))) {
		return '—';
	}

	// Older callers passed a locale such as "en-NG"; map it to its currency code.
	const normalized = /^en-NG$/i.test(String(currency))
		? 'NGN'
		: String(currency || 'NGN').toUpperCase();
	const symbol = CURRENCY_SYMBOLS[normalized] || CURRENCY_SYMBOLS.NGN;
	const value = Number(number);
	const formatted = Number.isInteger(value)
		? value.toLocaleString()
		: value.toLocaleString(undefined, {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2,
			});

	return `${symbol}${formatted}`;
};

export const useResetScrollPosition = () => {
	const location = useLocation();

	useEffect(() => {
		// Reset the scroll position to the top of the page
		window.scrollTo(0, 0);
	}, [location.pathname]);

	return null;
};


export const decodeToken = (token) => {
	try {
		return JSON.parse(atob(token.split(".")[1]));
	} catch (e) {
		return null;
	}
};

/**
 * Shuffles an array in place using the Fisher-Yates algorithm.
 * @param {Array} array 
 * @returns {Array} Shuffled array
 */
export const shuffleArray = (array) => {
	if (!Array.isArray(array)) return array;
	const shuffled = [...array];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
};
