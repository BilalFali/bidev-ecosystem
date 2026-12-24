"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { analyticsCookieNames, analyticsState, CONSENT_KEY, OPEN_CONSENT_EVENT } from "@/lib/consent";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

let loaded = false;

function addScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function loadAnalytics(gaId: string, clarityId: string) {
  if (loaded) return;
  loaded = true;
  const w = window as AnalyticsWindow;

  const layer = (w.dataLayer ??= []);
  // gtag.js only understands the `arguments` object, not an array.
  // eslint-disable-next-line prefer-rest-params
  w.gtag = function gtag() { layer.push(arguments); };
  w.gtag("js", new Date());
  w.gtag("config", gaId, { send_page_view: true });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);

  if (!w.clarity) {
    const clarity: NonNullable<AnalyticsWindow["clarity"]> = function () {
      // eslint-disable-next-line prefer-rest-params
      (clarity.q ??= []).push(arguments);
    };
    w.clarity = clarity;
  }
  w.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  addScript(`https://www.clarity.ms/tag/${clarityId}`);
}

/** Runs once, on the first interaction or after 10 seconds, so analytics never slow down loading. */
function whenIdle(run: () => void) {
  const events = ["pointerdown", "keydown", "touchstart"];
  const stop = () => {
    clearTimeout(timer);
    events.forEach((event) => window.removeEventListener(event, start));
  };
  const start = () => { stop(); run(); };
  const timer = setTimeout(start, 10_000);
  events.forEach((event) => window.addEventListener(event, start, { passive: true }));
  return stop;
}

function readChoice(): string | null {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}

function deleteAnalyticsCookies() {
  for (const name of analyticsCookieNames(document.cookie)) {
    for (const domain of ["", "; domain=.bidev.dev", "; domain=.www.bidev.dev"]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

export function Analytics({ gaId, clarityId }: { gaId: string; clarityId: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let stop = () => {};
    let active = true;
    const apply = (trace: string | null) => {
      if (!active) return;
      const state = analyticsState(readChoice(), trace);
      if (state === "ask") setOpen(true);
      if (state === "granted") stop = whenIdle(() => loadAnalytics(gaId, clarityId));
    };

    if (readChoice()) apply(null);
    else {
      fetch("/cdn-cgi/trace")
        .then((response) => (response.ok ? response.text() : null))
        .catch(() => null)
        .then(apply);
    }

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => {
      active = false;
      stop();
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    };
  }, [gaId, clarityId]);

  function choose(choice: "granted" | "denied") {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* storage blocked: ask again next time */ }
    setOpen(false);
    if (choice === "granted") return loadAnalytics(gaId, clarityId);
    deleteAnalyticsCookies();
    // Running scripts cannot be unloaded, and would set their cookies again.
    if (loaded) window.location.reload();
  }

  if (!open) return null;

  const button = "flex-1 sm:flex-none px-5 py-2.5 rounded-lg border border-border bg-bg-elevated text-sm font-semibold text-ink hover:border-accent transition-colors";
  return (
    <section
      aria-label="Cookie settings"
      className="fixed inset-x-4 bottom-20 md:bottom-4 md:left-auto md:max-w-md z-[60] p-5 rounded-lg border border-border bg-bg-card shadow-xl"
    >
      <p className="text-sm text-ink-muted leading-relaxed mb-4">
        May I use Google Analytics and Microsoft Clarity cookies to see which pages are useful and what is broken? The
        site works the same either way.{" "}
        <Link href="/privacy-policy" className="text-accent-light underline">Privacy policy</Link>
      </p>
      <div className="flex gap-3">
        <button type="button" onClick={() => choose("denied")} className={button}>Decline</button>
        <button type="button" onClick={() => choose("granted")} className={button}>Accept</button>
      </div>
    </section>
  );
}
