import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";

// Type define karo
interface CurrencyContextType {
  code: string;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextType>({ code: "GBP", symbol: "£" });

// children ka type ReactNode hoga
export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyContextType>({ code: "GBP", symbol: "£" });

  useEffect(() => {
    axios
      .get("/api/v1/onboarding/tenant-currency", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => {
        setCurrency({
          code: res.data.base_currency,
          symbol: res.data.currency_symbol,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <CurrencyContext.Provider value={currency}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);