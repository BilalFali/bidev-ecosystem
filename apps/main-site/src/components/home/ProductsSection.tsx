"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { formatPrice } from "@/lib/products-config";
import type { Product } from "@/lib/products-config";

export function ProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/home/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products: Product[] } | null) => {
        if (!cancelled && data) setProducts(data.products);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
      <SectionHeading
        eyebrow="starter kits"
        tone="tertiary"
        title="Production templates"
        subtitle="Skip the boilerplate and start from working code."
        href="/products"
        linkLabel="All products"
      />
      <div className={products.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "max-w-xl"}>
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="group flex flex-col gap-4 p-6 rounded-xl border border-border bg-bg-card hover:border-accent/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-semibold px-2.5 py-1 rounded bg-accent/10 text-accent-light border border-accent/20">
                {formatPrice(p.price)}
              </span>
              {p.badge && (
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-teal-muted text-teal border border-teal/25">
                  {p.badge}
                </span>
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-ink group-hover:text-accent-light transition-colors">{p.title}</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">{p.short_description}</p>
            </div>
            {p.features.length > 0 && (
              <ul className="flex flex-col gap-2 text-sm text-ink-muted">
                {p.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
            <span className="mt-auto pt-4 border-t border-border text-sm text-accent-light">View product</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
