export interface ContactMessage {
  name: string;
  email: string;
  subject: string | null;
  message: string;
}

type ParseResult = { ok: true; value: ContactMessage } | { ok: false; error: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function parseContactMessage(body: unknown): ParseResult {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const name = text(input.name);
  const email = text(input.email).toLowerCase();
  const subject = text(input.subject);
  const message = text(input.message);

  if (!name || !email || !message) return { ok: false, error: "Name, email and message are required." };
  if (name.length > 80) return { ok: false, error: "Name too long." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Invalid email address." };
  if (subject.length > 150) return { ok: false, error: "Subject too long (max 150 characters)." };
  if (message.length > 5000) return { ok: false, error: "Message too long (max 5000 characters)." };
  return { ok: true, value: { name, email, subject: subject || null, message } };
}

/** True when `max` of the given messages, newest first, were sent within the last hour. */
export function isRateLimited(createdAt: string[], max: number, now = Date.now()): boolean {
  const oldest = createdAt[max - 1];
  return oldest !== undefined && now - Date.parse(oldest) < 60 * 60 * 1000;
}
