// Small money helpers shared by the Finance page, Profile page and the AI context.
export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar ($)", locale: "en-US" },
  { code: "INR", symbol: "₹", label: "Indian Rupee (₹)", locale: "en-IN" },
  { code: "EUR", symbol: "€", label: "Euro (€)", locale: "en-IE" },
  { code: "GBP", symbol: "£", label: "British Pound (£)", locale: "en-GB" },
];

export function currencySymbol(code) {
  return CURRENCIES.find((c) => c.code === code)?.symbol || "$";
}

export function formatMoney(amount, code) {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  return `${c.symbol}${Number(amount || 0).toLocaleString(c.locale)}`;
}

// 7 -> "7 months", 27 -> "2 yr 3 mo"
export function formatMonths(months) {
  if (!Number.isFinite(months) || months <= 0) return "–";
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y} yr ${m} mo` : `${y} yr`;
}
