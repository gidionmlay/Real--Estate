"use client";

import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { FaqIntro } from "@/components/faq/FaqIntro";
import { StillAsking } from "@/components/faq/StillAsking";

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full bg-surface-white py-16 md:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[36%_1fr] lg:gap-14">
          <FaqIntro />
          <div className="min-w-0">
            <FaqAccordion />
            <StillAsking />
          </div>
        </div>
      </div>
    </section>
  );
}
