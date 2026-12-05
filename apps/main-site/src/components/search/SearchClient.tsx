"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search as SearchIcon, X } from "lucide-react";

export interface SearchItem {
  type: "Article" | "Troubleshooting" | "Tool" | "Snippet" | "Question" | "Resource";
  title: string;
  description: string;
  category: string;
  href: string;
  external?: boolean;
  /** Extra searchable text not shown in the result card (e.g. raw error message) */
  keywords?: string;
}

const TYPE_STYLES: Record<SearchItem["type"], string> = {
  Article: "bg-accent/10 text-accent border-accent/20",
  Troubleshooting: "bg-red-500/10 text-red-400 border-red-500/20",
  Tool: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Snippet: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Question: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  Resource: "bg-sky-500/10 text-sky-400 border-sky-500/20",
};

export function SearchClient({ items }: { items: SearchItem[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      router.replace("/search", { scroll: false });
      return;
    }
    const timeout = window.setTimeout(() => {
      router.replace(`/search?q=${encodeURIComponent(q)}`, { scroll: false });
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [query, router]);

  const results = useMemo(() => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (terms.length === 0) return [];

    return items
      .map((item) => {
        const title = item.title.toLowerCase();
        const description = item.description.toLowerCase();
        const category = item.category.toLowerCase();
        const keywords = item.keywords?.toLowerCase() ?? "";
        let score = 0;

        for (const term of terms) {
          if (title === term) score += 40;
          if (title.includes(term)) score += 12;
          if (category.includes(term)) score += 8;
          if (keywords.includes(term)) score += 6;
          if (description.includes(term)) score += 3;
        }

        return { item, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 60)
      .map(({ item }) => item);
  }, [items, query]);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-3xl font-bold text-ink mb-6">Search</h1>

      <div
        role="search"
        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-bg-card border border-border focus-within:border-accent transition-colors mb-8"
      >
        <SearchIcon className="w-4 h-4 text-ink-faint shrink-0" />
        <input
          ref={inputRef}
          autoFocus
          type="search"
          aria-label="Search BiDev"
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              setQuery("");
              inputRef.current?.focus();
            }
          }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles, errors, tools, snippets, interview questions, resources…"
          className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="rounded p-1 text-ink-faint hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {query.trim() === "" ? (
        <p className="text-sm font-mono text-ink-faint">$ start typing to search articles, tools, snippets…</p>
      ) : results.length === 0 ? (
        <p className="text-sm font-mono text-ink-faint">
          $ grep -r &quot;{query}&quot; . — 0 matches
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-ink-faint">{results.length} result{results.length === 1 ? "" : "s"}</p>
          {results.map((item, i) => (
            <Link
              key={`${item.type}-${item.href}-${i}`}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="group flex flex-col gap-1.5 p-4 rounded-xl border border-border bg-bg-card hover:border-accent/30 hover:bg-bg-elevated transition-all"
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${TYPE_STYLES[item.type]}`}>
                  {item.type}
                </span>
                <span className="text-xs text-ink-faint">{item.category}</span>
              </div>
              <h2 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors leading-snug">
                {item.title}
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">{item.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
