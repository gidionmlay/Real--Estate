"use client";

import { useState } from "react";
import Image from "next/image";
import { MessageCircle, Phone } from "lucide-react";
import type { Broker, Plot } from "@/types/plot";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/contact";

type BrokerCardProps = {
  broker: Broker;
  plot: Plot;
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function BrokerCard({ broker, plot }: BrokerCardProps) {
  const [imageError, setImageError] = useState(false);

  const telUrl = buildTelUrl(broker.phone);
  const whatsappUrl = buildWhatsAppUrl(broker, plot);

  return (
    <section aria-labelledby="broker-heading" className="py-8">
      <h2
        id="broker-heading"
        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        Listed by
      </h2>

      <div className="mt-4 flex flex-col gap-5 rounded-[20px] border border-black/[0.06] bg-surface-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-brand-navy text-hero-text flex items-center justify-center font-semibold text-[16px]">
            {!imageError && broker.photo ? (
              <Image
                src={broker.photo}
                alt={broker.name}
                fill
                sizes="56px"
                onError={() => setImageError(true)}
                className="object-cover"
              />
            ) : (
              <span aria-hidden="true">{getInitials(broker.name)}</span>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[16px] font-semibold text-brand-navy truncate">
              {broker.name}
            </p>
            <p className="text-[13.5px] text-ink-slate truncate">
              {broker.role}
            </p>
            {broker.languages.length > 0 && (
              <p className="mt-1 text-[12px] text-ink-muted">
                Speaks: {broker.languages.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={telUrl}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-[var(--radius-button)] bg-brand-navy px-4 py-2.5 text-[14px] font-medium text-hero-text transition-colors hover:bg-brand-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[#16A34A] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}

