"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Check, Clock } from "lucide-react";

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return "just now";
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const POLL_NORMAL = 60_000;
const POLL_FAST   =  5_000;  // 5 s after submitting (watch for approval)
const FAST_TICKS  = 12;      // stay in fast mode for 60 s then relax
const MAX_POLL_DURATION = 5 * 60_000;

interface Props { slug: string }

export function Comments({ slug }: Props) {
  const [comments,  setComments]  = useState<Comment[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [fetchErr,  setFetchErr]  = useState(false);
  const fastTicksLeft = useRef(0);
  const pollingUntil  = useRef(0);
  const nextCommentPage = useRef(2);
  const timerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasOlderComments, setHasOlderComments] = useState(false);
  const [loadingOlderComments, setLoadingOlderComments] = useState(false);

  // Form
  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [sending,       setSending]       = useState(false);
  const [sent,          setSent]          = useState(false);
  const [wasAutoApproved, setWasAutoApproved] = useState(false);
  const [formErr,       setFormErr]       = useState("");

  const fetchComments = useCallback(async (silent = false, page = 1, append = false) => {
    if (!silent) setLoading(true);
    try {
      const r = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}&page=${page}`, { cache: "no-store" });
      if (!r.ok) throw new Error("fetch failed");
      const d = await r.json() as { comments: Comment[] };
      const pageComments = (d.comments ?? []).reverse();
      if (page > 1 && append) {
        setComments((previous) => [...pageComments, ...previous]);
      } else if (page === 1 && append) {
        setComments((previous) => {
          const latestIds = new Set(pageComments.map((comment) => comment.id));
          return [...previous.filter((comment) => !latestIds.has(comment.id)), ...pageComments];
        });
      } else {
        setComments(pageComments);
      }
      if (!append || page > 1) {
        setHasOlderComments(r.headers.get("X-Has-More") === "true");
      }
      if (!append && page === 1) nextCommentPage.current = 2;
      if (page > 1) nextCommentPage.current = r.headers.get("X-Has-More") === "true" ? page + 1 : page;
      setFetchErr(false);
    } catch {
      if (!silent) setFetchErr(true);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [slug]);

  async function loadOlderComments() {
    if (loadingOlderComments || !hasOlderComments) return;
    setLoadingOlderComments(true);
    await fetchComments(true, nextCommentPage.current, true);
    setLoadingOlderComments(false);
  }

  // Polling loop
  const scheduleNext = useCallback(() => {
    if (Date.now() >= pollingUntil.current) return;
    const delay = fastTicksLeft.current > 0 ? POLL_FAST : POLL_NORMAL;
    if (fastTicksLeft.current > 0) fastTicksLeft.current--;

    timerRef.current = setTimeout(async () => {
      if (document.visibilityState !== "hidden") await fetchComments(true, 1, true);
      if (Date.now() < pollingUntil.current) scheduleNext();
    }, delay);
  }, [fetchComments]);

  useEffect(() => {
    fetchComments(false);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [fetchComments]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending || sent) return;
    setFormErr("");
    setSending(true);
    try {
      const res  = await fetch("/api/comments", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ slug, author_name: name, author_email: email, content, website }),
      });
      const data = await res.json() as { ok: boolean; approved?: boolean; error?: string };
      if (data.ok) {
        setSent(true);
        setWasAutoApproved(data.approved !== false);
        setName(""); setEmail(""); setContent("");
        if (data.approved !== false) {
          await fetchComments(true, 1, true);
        } else {
          fastTicksLeft.current = FAST_TICKS;
          pollingUntil.current = Date.now() + MAX_POLL_DURATION;
          if (timerRef.current) clearTimeout(timerRef.current);
          scheduleNext();
        }
      } else {
        setFormErr(data.error ?? "Something went wrong.");
      }
    } catch {
      setFormErr("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-2">
      <h2 className="text-xl font-bold text-ink mb-6">
        Comments
        {!loading && comments.length > 0 && (
          <span className="ml-2 text-sm font-normal text-ink-faint">
            ({comments.length}{hasOlderComments ? "+" : ""})
          </span>
        )}
      </h2>

      {/* Comment list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse h-20 rounded-xl bg-bg-elevated border border-border" />
          ))}
        </div>
      ) : fetchErr ? (
        <div className="py-8 text-center rounded-xl border border-dashed border-border text-ink-faint text-sm">
          Could not load comments.{" "}
          <button onClick={() => fetchComments(false)} className="text-accent hover:underline">Retry</button>
        </div>
      ) : comments.length === 0 ? (
        <div className="py-10 text-center rounded-xl border border-dashed border-border text-ink-faint text-sm">
          No comments yet — be the first to leave one below.
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-accent text-sm font-bold uppercase">
                  {c.author_name.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0 bg-bg-elevated border border-border rounded-xl px-4 py-3">
                <div className="flex items-baseline gap-2 mb-1.5">
                  <span className="text-sm font-semibold text-ink">{c.author_name}</span>
                  <span className="text-xs text-ink-faint">{timeAgo(c.created_at)}</span>
                </div>
                <p className="text-sm text-ink-muted whitespace-pre-wrap leading-relaxed">{c.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && !fetchErr && hasOlderComments && (
        <button
          type="button"
          onClick={loadOlderComments}
          disabled={loadingOlderComments}
          className="mt-4 text-sm text-accent hover:underline disabled:opacity-50"
        >
          {loadingOlderComments ? "Loading…" : "Load older comments"}
        </button>
      )}

      {/* Submit form */}
      <div className="mt-8 rounded-xl border border-border bg-bg-elevated p-5">
        {sent ? (
          <div className="text-center py-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 ${wasAutoApproved ? "bg-green-500/15 border border-green-500/25" : "bg-amber-500/15 border border-amber-500/25"}`}>
              {wasAutoApproved
                ? <Check className="w-5 h-5 text-green-400" strokeWidth={2.5} />
                : <Clock className="w-5 h-5 text-amber-400" strokeWidth={2} />}
            </div>
            <p className="font-medium text-ink mb-1">
              {wasAutoApproved ? "Comment posted!" : "Comment submitted!"}
            </p>
            <p className="text-sm text-ink-faint max-w-xs mx-auto">
              {wasAutoApproved
                ? "Your comment is now live. Scroll up to see it."
                : "It’s pending review. We’ll check for approval for a few minutes; refresh later if needed."}
            </p>
            <button
              onClick={() => setSent(false)}
              className="mt-4 text-xs text-accent hover:underline"
            >
              Leave another comment
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-sm font-semibold text-ink mb-4">Leave a comment</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-ink-faint mb-1 block">Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    maxLength={80}
                    disabled={sending}
                    className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="text-xs text-ink-faint mb-1 block">
                    Email <span className="text-ink-faint/60">(optional, not shown)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={sending}
                    className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-ink-faint mb-1 block">Comment *</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share your thoughts, questions, or feedback…"
                  required
                  rows={4}
                  maxLength={2000}
                  disabled={sending}
                  className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent transition-colors resize-y disabled:opacity-60"
                />
                <p className="text-[11px] text-ink-faint/60 mt-1 text-right">
                  {content.length}/2000
                </p>
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="comment-website">Leave this empty</label>
                <input id="comment-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>

              {formErr && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {formErr}
                </p>
              )}

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-ink-faint">Comments appear after review.</p>
                <button
                  type="submit"
                  disabled={sending}
                  className="px-5 py-2 rounded-lg bg-accent text-bg text-sm font-semibold hover:bg-accent-hover transition-colors disabled:opacity-60 shrink-0"
                >
                  {sending ? "Posting…" : "Post Comment"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
