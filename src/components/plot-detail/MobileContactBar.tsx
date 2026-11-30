import { MessageCircle, Phone } from "lucide-react";
import type { Broker, Plot } from "@/types/plot";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/contact";
import { formatPriceCompact, formatPriceDetail } from "@/lib/format";

type MobileContactBarProps = {
  plot: Plot;
  broker: Broker;
};

export function MobileContactBar({ plot, broker }: MobileContactBarProps) {
  const telUrl = buildTelUrl(broker.phone);
  const whatsappUrl = buildWhatsAppUrl(broker, plot);
  const compactPrice = formatPriceCompact(plot.price, plot.listing);
  const fullPrice = formatPriceDetail(plot.price, plot.listing);

  return (
    <div
      aria-label="Quick contact actions"
      style={{
        paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
      }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.08] bg-surface-white/95 px-4 pt-3 shadow-[0_-6px_24px_rgba(15,30,46,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-[var(--spacing-container-max)] items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            {plot.listing === "sale" ? "Price" : "Rent"}
          </p>
          <p
            title={fullPrice}
            className="truncate text-[16px] font-semibold text-brand-navy tabular-nums"
          >
            {compactPrice}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={telUrl}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-button)] bg-brand-navy px-4 py-2.5 text-[14px] font-medium text-hero-text transition-colors hover:bg-brand-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-button)] bg-[#16A34A] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}

