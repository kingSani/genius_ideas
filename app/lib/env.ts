export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Add it to .env.local.`);
  return value;
}

export function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  const n = raw === undefined || raw === "" ? NaN : Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

/** Flat delivery fee in naira. */
export const shippingFeeNgn = () => intEnv("SHIPPING_FEE_NGN", 3000);
/** Orders at or above this subtotal ship free. Set 0 to disable free shipping. */
export const freeShippingThresholdNgn = () =>
  intEnv("FREE_SHIPPING_THRESHOLD_NGN", 50000);
