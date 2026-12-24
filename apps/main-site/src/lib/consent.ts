export const CONSENT_KEY = "analytics-consent";
export const OPEN_CONSENT_EVENT = "open-cookie-settings";

export type AnalyticsState = "granted" | "denied" | "ask";

// EU members, plus Iceland, Liechtenstein, Norway, the UK and Switzerland.
const CONSENT_COUNTRIES = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "),
);

/**
 * Whether analytics may run. `trace` is Cloudflare's /cdn-cgi/trace response,
 * which contains the visitor's country; null when it could not be read.
 */
export function analyticsState(saved: string | null, trace: string | null): AnalyticsState {
  if (saved === "granted" || saved === "denied") return saved;
  const country = /^loc=([A-Z]{2})$/m.exec(trace ?? "")?.[1];
  if (!country || country === "XX" || CONSENT_COUNTRIES.has(country)) return "ask";
  return "granted";
}

export function analyticsCookieNames(cookies: string): string[] {
  return cookies
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => /^(_ga(_.*)?|_clck|_clsk)$/.test(name));
}
