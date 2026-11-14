// src/hooks/use-currency.ts
import { useQuery } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";

interface CurrencyResponse {
  base_currency: string;
  currency_symbol: string;
}

export function useCurrency() {
  // API call to fetch tenant currency
  const { data } = useQuery({
    queryKey: ["tenant-currency"],
    queryFn: () => apiFetch<CurrencyResponse>("/api/v1/onboarding/tenant-currency"),
    staleTime: 1000 * 60 * 60, // 1 hour cache
  });

  // Default to GBP if loading or error
  const base_currency = data?.base_currency || "GBP";
  const currency_symbol = data?.currency_symbol || "£";

  // Function to format standard amounts (e.g. £1,000 or ₹1,000)
  const format = (amount: number | string | null | undefined) => {
    if (amount === null || amount === undefined || amount === "") return `${currency_symbol}0`;
    const num = Number(amount);
    if (!Number.isFinite(num)) return `${currency_symbol}0`;
    
    // Use locale based on currency
    const locale = base_currency === "INR" ? "en-IN" : "en-GB";
    return `${currency_symbol}${num.toLocaleString(locale, { maximumFractionDigits: 0 })}`;
  };

  // Function to format compact amounts (e.g. £1.5k or ₹1.5L)
  const formatCompact = (amount: number | string | null | undefined) => {
    if (amount === null || amount === undefined || amount === "") return `${currency_symbol}0`;
    const num = Number(amount);
    if (!Number.isFinite(num)) return `${currency_symbol}0`;
    
    if (base_currency === "INR") {
      if (num >= 10000000) return `${currency_symbol}${(num / 10000000).toFixed(1)}Cr`;
      if (num >= 100000) return `${currency_symbol}${(num / 100000).toFixed(1)}L`;
      if (num >= 1000) return `${currency_symbol}${(num / 1000).toFixed(1)}k`;
      return `${currency_symbol}${num}`;
    } else {
      if (num >= 1000000) return `${currency_symbol}${(num / 1000000).toFixed(1)}M`;
      if (num >= 1000) return `${currency_symbol}${(num / 1000).toFixed(1)}k`;
      return `${currency_symbol}${num}`;
    }
  };

  return { base_currency, currency_symbol, format, formatCompact };
}