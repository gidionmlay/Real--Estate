"use client";

import { useEffect, useState } from "react";
import { Check, MapPin, Share2 } from "lucide-react";
import type { Plot } from "@/types/plot";
import { Badge } from "@/components/ui/Badge";
import {
  formatPlotType,
  formatPriceDetail,
  formatPricePerSqm,
} from "@/lib/format";

type PlotHeaderProps = {
  plot: Plot;
};

export function PlotHeader({ plot }: PlotHeaderProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${plot.title} | Ardhi`,
      text: `${plot.title} in ${plot.area}, ${plot.region} — ${formatPriceDetail(plot.price, plot.listing)}`,
      url: shareUrl,
    };

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        // User cancelled share sheet; don't fall back to clipboard toast
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      // Fallback for older browsers without clipboard permission
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
    }
  };

  const priceDetail = formatPriceDetail(plot.price, plot.listing);
  const pricePerSqm = formatPricePerSqm(plot.price, plot.sizeSqm, plot.listing);

  return (
    <header className="pb-8">
      {/* Badges + Share row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="type">{formatPlotType(plot.type)}</Badge>
          <Badge variant="status" className="border border-black/[0.08]">
            {plot.listing === "sale" ? "SALE" : "RENT"}
          </Badge>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-button)] border border-black/[0.1] bg-surface-white px-4 py-2 text-[14px] font-medium text-brand-navy transition-colors hover:bg-black/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Link copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      {/* Main plot title (sole h1 on page) */}
      <h1 className="mt-4 text-[32px] sm:text-[38px] lg:text-[42px] font-semibold leading-[1.12] tracking-[-0.03em] text-brand-navy">
        {plot.title}
      </h1>

      {/* Location row */}
      <p className="mt-3 flex items-center gap-1.5 text-[15px] text-ink-slate">
        <MapPin
          className="h-4 w-4 shrink-0 text-ink-muted"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>
          {plot.area}, {plot.region}
        </span>
      </p>

      {/* Price + computed price per sqm */}
      <div className="mt-6">
        <p className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-brand-navy tabular-nums">
          {priceDetail}
        </p>
        {pricePerSqm && (
          <p className="mt-1 text-[14px] text-ink-muted tabular-nums">
            {pricePerSqm}
          </p>
        )}
      </div>

      {/* Accessible toast notification when link is copied */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-5 bottom-24 lg:bottom-6 z-40"
      >
        {copied && (
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-button)] bg-brand-navy px-4 py-2.5 text-[13.5px] font-medium text-hero-text shadow-lg">
            <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Link copied</span>
          </div>
        )}
      </div>
    </header>
  );
}

