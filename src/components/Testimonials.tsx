"use client";

import { useMemo, useState } from "react";
import { Star, CheckCircle, Pause, Play } from "lucide-react";

export interface Testimonial {
  name: string;
  quote: string;
  game?: string;
  robux?: number;
  time?: string;
}

function TestimonialCard({ item }: { item: Testimonial }) {
  const isUsername = item.name.includes("_") || item.name.includes(".");

  return (
    <div className="w-[268px] sm:w-[340px] shrink-0 rounded-2xl border border-[#1e2a23] bg-[#111714] p-4 sm:p-5 transition-colors duration-200 hover:border-[#00b869]/50 flex flex-col justify-between select-none">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-0.5 text-amber-400" aria-label="Rating 5 dari 5">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ))}
          </div>
          {item.time && (
            <span className="text-[11px] font-medium text-[#9eb0a6]">
              {item.time}
            </span>
          )}
        </div>

        <blockquote className="text-xs sm:text-sm text-[#e6eee9] leading-relaxed line-clamp-3">
          “{item.quote}”
        </blockquote>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1e2a23] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <CheckCircle className="h-3.5 w-3.5 text-[#00b869] shrink-0" aria-hidden="true" />
          <span
            className={`text-xs font-bold truncate ${
              isUsername ? "text-[#34d399] font-mono tracking-tight" : "text-white"
            }`}
          >
            {item.name}
          </span>
        </div>

        {item.game && (
          <span className="shrink-0 text-[10px] font-semibold text-[#9eb0a6] rounded-md bg-[#0a0e0c] px-2 py-0.5 border border-[#1e2a23]">
            {item.game}
          </span>
        )}
      </div>
    </div>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  const [paused, setPaused] = useState(false);
  const validItems = useMemo(() => {
    return Array.isArray(items)
      ? items.filter((it) => it && (it.quote?.trim() || it.name?.trim()))
      : [];
  }, [items]);

  if (!validItems.length) return null;

  const mid = Math.ceil(validItems.length / 2);
  const row1 = validItems.slice(0, mid);
  const row2 = validItems.slice(mid);

  const marqueeRow1 = [...row1, ...row1];
  const marqueeRow2 = [...row2, ...row2];

  return (
    <section
      className="w-full max-w-full min-w-0 overflow-hidden border-b border-[#1e2a23] py-12 sm:py-16 bg-[#0a0e0c]"
      aria-label="Ulasan pelanggan"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-center sm:text-left">
        <div>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
            Ulasan Pembeli
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#9eb0a6] max-w-xl">
            Pengalaman pelanggan cloverbux saat top up Robux, Diamond, UC, dan FC Points.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="self-center sm:self-auto inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#1e2a23] bg-[#111714] px-4 py-2 text-xs font-semibold text-[#e6eee9] hover:border-[#00b869]/60 hover:text-white transition-colors"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5 text-[#00b869]" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5 text-[#00b869]" aria-hidden="true" />
          )}
          <span>{paused ? "Putar ulasan" : "Jeda ulasan"}</span>
        </button>
      </div>

      <div
        data-paused={paused ? "true" : "false"}
        className="relative w-full max-w-full min-w-0 overflow-hidden space-y-4"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 bg-gradient-to-r from-[#0a0e0c] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 bg-gradient-to-l from-[#0a0e0c] to-transparent z-10" />

        <div className="w-full max-w-full min-w-0 overflow-hidden">
          <div className="animate-marquee-left flex gap-3.5 sm:gap-4 px-2">
            {marqueeRow1.map((item, idx) => (
              <TestimonialCard key={`r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="w-full max-w-full min-w-0 overflow-hidden">
          <div className="animate-marquee-right flex gap-3.5 sm:gap-4 px-2">
            {marqueeRow2.map((item, idx) => (
              <TestimonialCard key={`r2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
