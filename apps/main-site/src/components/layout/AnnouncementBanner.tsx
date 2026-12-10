"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface AnnouncementSettings {
  enabled: boolean;
  text: string;
  url: string;
}

export function AnnouncementBanner() {
  const [settings, setSettings] = useState<AnnouncementSettings | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/announcement-banner")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AnnouncementSettings | null) => {
        if (!cancelled) setSettings(data);
      })
      .catch(() => {
        if (!cancelled) setSettings(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!settings) return null;

  return (
    <div className="relative z-[60] w-full">
      <a
        href={settings.url}
        className="flex min-h-11 w-full items-center justify-center gap-2 bg-accent px-4 py-2.5 text-center text-sm font-semibold text-accent-strong transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span>{settings.text}</span>
        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </div>
  );
}
