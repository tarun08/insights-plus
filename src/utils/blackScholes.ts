/**
 * Black-Scholes Mathematical Models
 */

// Cumulative Normal Distribution helper
const cnd = (x: number): number => {
  const a1 = 0.31938153, a2 = -0.356563782, a3 = 1.781477937, a4 = -1.821255978, a5 = 1.330274429;
  const L = Math.abs(x);
  const K = 1.0 / (1.0 + 0.2316419 * L);
  let d = 1.0 - 1.0 / Math.sqrt(2 * Math.PI) * Math.exp(-L * L / 2.0) * (a1 * K + a2 * K * K + a3 * Math.pow(K, 3) + a4 * Math.pow(K, 4) + a5 * Math.pow(K, 5));
  if (x < 0) d = 1.0 - d;
  return d;
};

export const calculateGreeks = (
  s: number, // Spot Price
  k: number, // Strike Price
  t: number, // Time to Expiry (in years)
  v: number, // Volatility (as decimal, e.g., 0.2 for 20%)
  r: number, // Risk-free rate (e.g., 0.07 for 7%)
  type: 'CE' | 'PE'
) => {
  if (t <= 0) t = 0.000001; // Avoid division by zero
  const d1 = (Math.log(s / k) + (r + v * v / 2.0) * t) / (v * Math.sqrt(t));
  const d2 = d1 - v * Math.sqrt(t);

  let delta = 0;
  let price = 0;

  if (type === 'CE') {
    price = s * cnd(d1) - k * Math.exp(-r * t) * cnd(d2);
    delta = cnd(d1);
  } else {
    price = k * Math.exp(-r * t) * cnd(-d2) - s * cnd(-d1);
    delta = cnd(d1) - 1;
  }

  return { price, delta };
};

/**
 * Solves for Implied Volatility using Newton-Raphson
 */
export const calculateIV = (
  targetPrice: number,
  s: number,
  k: number,
  t: number,
  r: number,
  type: 'CE' | 'PE'
): number => {
  let v = 0.3; // Initial guess (30% IV)
  for (let i = 0; i < 20; i++) {
    const { price } = calculateGreeks(s, k, t, v, r, type);
    const diff = targetPrice - price;
    if (Math.abs(diff) < 0.01) break;
    
    // Simple nudge for volatility adjustment
    const vega = s * Math.sqrt(t) * (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * Math.pow((Math.log(s / k) + (r + v * v / 2.0) * t) / (v * Math.sqrt(t)), 2));
    v += diff / (vega || 0.01);
    
    if (v <= 0) v = 0.001;
    if (v > 5) v = 5;
  }
  return v;
};
