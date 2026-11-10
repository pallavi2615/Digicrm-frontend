// import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
// import axios from "axios";

// // Type define karo
// interface CurrencyContextType {
//   code: string;
//   symbol: string;
// }

// const CurrencyContext = createContext<CurrencyContextType>({ code: "GBP", symbol: "£" });

// // children ka type ReactNode hoga
// export function CurrencyProvider({ children }: { children: ReactNode }) {
//   const [currency, setCurrency] = useState<CurrencyContextType>({ code: "GBP", symbol: "£" });

//   useEffect(() => {
//     axios
//       .get("/api/v1/onboarding/tenant-currency", {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       })
//       .then((res) => {
//         setCurrency({
//           code: res.data.base_currency,
//           symbol: res.data.currency_symbol,
//         });
//       })
//       .catch(() => {});
//   }, []);

//   return (
//     <CurrencyContext.Provider value={currency}>
//       {children}
//     </CurrencyContext.Provider>
//   );
// }

// export const useCurrency = () => useContext(CurrencyContext);


import React, { createContext, useContext, ReactNode } from "react";

interface CurrencyContextType {
  code: string;
  symbol: string;
  format: (amount: number) => string;
  formatCompact: (amount: number) => string;
}

const GBP: CurrencyContextType = {
  code: "GBP",
  symbol: "£",
  format: (n: number) => {
    if (!Number.isFinite(n)) return "£0";
    return `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  },
  formatCompact: (n: number) => {
    if (!Number.isFinite(n)) return "£0";
    const abs = Math.abs(n);
    if (abs >= 1e6) return `£${(n / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `£${(n / 1e3).toFixed(1)}K`;
    return `£${n.toFixed(0)}`;
  },
};

const CurrencyContext = createContext<CurrencyContextType>(GBP);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  return <CurrencyContext.Provider value={GBP}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);