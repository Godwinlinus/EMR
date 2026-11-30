export const toSeries = (rec: Record<string, number> = {}) =>
  Object.entries(rec).map(([name, value]) => ({ name, value }));

export const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);