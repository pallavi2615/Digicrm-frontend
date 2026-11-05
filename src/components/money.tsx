import React from "react";
// ⭐ Path fix: ../contexts/ (s ke saath)
import { useCurrency } from "../contexts/CurrencyContext";

// Props ka type define karo
interface MoneyProps {
  value: number | string;
  showCode?: boolean;
  compact?: boolean;
}

export default function Money({ value, showCode = true, compact = false }: MoneyProps) {
  const { symbol, code } = useCurrency();
  const num = Number(value || 0);

  if (compact) {
    const formatted =
      num >= 1_000_000
        ? `${(num / 1_000_000).toFixed(1)}M`
        : num >= 1_000
        ? `${(num / 1_000).toFixed(1)}K`
        : num.toFixed(0);
    return <span>{symbol}{formatted}</span>;
  }

  const formatted = num.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <span>
      {symbol}{formatted}
      {showCode && (
        <span style={{ fontSize: "0.8em", color: "#6B7280", marginLeft: 4 }}>
          {code}
        </span>
      )}
    </span>
  );
}