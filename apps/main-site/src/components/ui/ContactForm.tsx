"use client";

import { useState } from "react";

const FIELD =
  "px-4 py-3 rounded-lg bg-bg-card border border-border text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent text-sm transition-colors";
const LABEL = "text-sm font-medium text-ink";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) return setStatus("sent");
      setError(data.error ?? "Could not send your message. Please email me instead.");
    } catch {
      setError("Could not send your message. Check your connection or email me instead.");
    }
    setStatus("idle");
  };

  if (status === "sent") {
    return (
      <div role="status" className="p-6 rounded-lg bg-bg-card border border-border">
        <p className="font-semibold text-ink mb-1">Message sent</p>
        <p className="text-sm text-ink-muted">Thanks for writing. I&apos;ll reply to the email address you gave.</p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-name" className={LABEL}>Name</label>
          <input id="contact-name" name="name" type="text" required maxLength={80} autoComplete="name" placeholder="Your name" className={FIELD} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className={LABEL}>Email</label>
          <input id="contact-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="your@email.com" className={FIELD} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-subject" className={LABEL}>Subject</label>
        <input id="contact-subject" name="subject" type="text" maxLength={150} placeholder="Tool suggestion, freelance, partnership…" className={FIELD} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-message" className={LABEL}>Message</label>
        <textarea id="contact-message" name="message" required maxLength={5000} rows={6} placeholder="Tell me about it…" className={`${FIELD} resize-y`} />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={status === "sending"}
        className="self-start px-8 py-3 rounded-lg bg-accent text-bg font-semibold text-sm hover:bg-accent-hover disabled:opacity-60 transition-colors">
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
