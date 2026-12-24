import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { DeleteMessageButton } from "@/components/ui/DeleteMessageButton";
import { formatDate } from "@/lib/utils";
import { ADMIN_PAGE_SIZE, getPage, getPageRange } from "@/lib/pagination";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
}

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const page = getPage(new URLSearchParams(params.page ? { page: params.page } : {}));
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id,name,email,subject,message,created_at")
    .order("created_at", { ascending: false })
    .order("id")
    .range(...getPageRange(page));
  const rows = (data ?? []) as unknown as ContactMessage[];
  const hasMore = rows.length > ADMIN_PAGE_SIZE;
  const messages = rows.slice(0, ADMIN_PAGE_SIZE);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <DashboardHeader title="Messages" description="Sent from the contact form on bidev.dev" />

      {error ? (
        <p role="alert" className="py-10 text-center text-sm text-red-400 border border-dashed border-border rounded-xl">
          Could not load messages.
        </p>
      ) : messages.length === 0 ? (
        <div className="py-16 text-center text-sm text-ink-faint border border-dashed border-border rounded-xl">
          <Mail className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p>No messages{page > 1 ? " on this page" : " yet"}.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden bg-bg-elevated divide-y divide-border">
          {messages.map((m) => (
            <div key={m.id} className="px-5 py-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap text-xs text-ink-faint">
                  <span className="text-sm font-semibold text-ink">{m.name}</span>
                  <a
                    href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject ?? "your message to bidev.dev"}`)}`}
                    className="text-accent hover:underline break-all"
                  >
                    {m.email}
                  </a>
                  <span>·</span>
                  <span>{formatDate(m.created_at)}</span>
                </div>
                {m.subject && <p className="text-sm font-medium text-ink mb-1 break-words">{m.subject}</p>}
                <p className="text-sm text-ink-muted whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
              </div>
              <DeleteMessageButton id={m.id} />
            </div>
          ))}
        </div>
      )}

      {(page > 1 || hasMore) && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm text-ink-muted">
          {page > 1 ? <Link href={`/messages?page=${page - 1}`} className="hover:text-ink">Previous</Link> : <span />}
          <span className="text-xs text-ink-faint">Page {page}</span>
          {hasMore ? <Link href={`/messages?page=${page + 1}`} className="hover:text-ink">Next</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
