const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
});
const int = new Intl.NumberFormat('en-US');

export const money = (v) => usd.format(v);
export const moneyWhole = (v) => usdWhole.format(v);
export const moneyAxis = (v) => (Math.abs(v) >= 1000 ? usdCompact.format(v) : usdWhole.format(v));
export const count = (v) => int.format(v);
export const pct = (v, digits = 1) => `${(v * 100).toFixed(digits)}%`;

// Round axis ticks (e.g. $0, $500, $1K…) instead of Recharts' default quarters of the max.
export function niceTicks(max, target = 5) {
  if (!max || max <= 0) return [0];
  const raw = max / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  const ticks = [];
  for (let t = 0; t < max + step; t += step) ticks.push(t);
  return ticks;
}
