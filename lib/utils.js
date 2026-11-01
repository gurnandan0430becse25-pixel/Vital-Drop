import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/**
 * Format a numeric value as Indian Rupees (INR) using the Indian numbering system.
 */
export function formatINR(amount, { decimals = 2, compact = false } = {}) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return "₹0.00";

    if (compact) {
        const abs = Math.abs(num);
        const sign = num < 0 ? "-" : "";
        if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(decimals)} Cr`;
        if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(decimals)} L`;
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}

/**
 * Format a percentage change with an explicit + / - sign.
 */
export function formatSignedPercent(value, decimals = 2) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "0.00%";
    const prefix = num > 0 ? "+" : "";
    return `${prefix}${num.toFixed(decimals)}%`;
}
