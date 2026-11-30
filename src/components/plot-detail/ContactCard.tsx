import { MessageCircle, Phone } from "lucide-react";
import type { Broker, Plot } from "@/types/plot";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/contact";
import { formatPriceDetail, formatPricePerSqm } from "@/lib/format";
import { EnquiryForm } from "./EnquiryForm";

type ContactCardProps = {
  plot: Plot;
  broker: Broker;
};

export function ContactCard({ plot, broker }: ContactCardProps) {
  const telUrl = buildTelUrl(broker.phone);
  const whatsappUrl = buildWhatsAppUrl(broker, plot);
  const priceDetail = formatPriceDetail(plot.price, plot.listing);
  const pricePerSqm = formatPricePerSqm(plot.price, plot.sizeSqm, plot.listing);

  return (
    <aside
      aria-label="Contact broker and book a site visit"
      className="sticky top-24 rounded-[22px] border border-black/[0.07] bg-surface-white p-6 shadow-[0_8px_28px_rgba(15,30,46,0.06)]"
    >
      {/* Price summary */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {plot.listing === "sale" ? "Asking price" : "Monthly lease"}
        </p>
        <p className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-brand-navy tabular-nums">
          {priceDetail}
        </p>
        {pricePerSqm && (
          <p className="mt-0.5 text-[13px] text-ink-muted tabular-nums">
            {pricePerSqm}
          </p>
        )}
      </div>

      {/* Primary direct contact actions */}
      <div className="mt-5 flex flex-col gap-2.5">
        <a
          href={telUrl}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-brand-navy px-4 py-3 text-[14.5px] font-medium text-hero-text transition-colors hover:bg-brand-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span>Call broker</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[#16A34A] px-4 py-3 text-[14.5px] font-medium text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>

      <div aria-hidden="true" className="my-6 h-px w-full bg-black/[0.08]" />

      {/* Site visit enquiry form */}
      <div>
        <h2 className="text-[16px] font-semibold text-brand-navy">
          Book a site visit
        </h2>
        <p className="mt-1 mb-4 text-[13px] text-ink-muted">
          Send a note to {broker.name} to arrange an in-person inspection.
        </p>
        <EnquiryForm plotId={plot.id} brokerName={broker.name} />
      </div>
    </aside>
  );
}

