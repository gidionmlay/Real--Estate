"use client";

import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/contact";
import { MOTION_EASE_OUT } from "@/lib/motion";
import { siteConfig } from "@/lib/siteConfig";

export function StillAsking() {
  const prefersReducedMotion = useReducedMotion();
  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.contact.whatsapp,
    `Hello, I have a question about buying land on ${siteConfig.name}.`
  );

  return (
    <motion.aside
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: MOTION_EASE_OUT }}
      aria-labelledby="still-asking-heading"
      className="mt-6 rounded-[24px] bg-brand-navy p-5 text-white md:p-7"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 id="still-asking-heading" className="text-[20px] font-medium leading-tight tracking-[-0.02em]">
            Still have questions?
          </h3>
          <p className="mt-1 text-[14px] leading-relaxed text-white/75">
            A broker will reply on WhatsApp.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
          <Button
            href={whatsappUrl}
            variant="light"
            className="h-11 w-full px-5 text-[13.5px] sm:w-auto"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask on WhatsApp
          </Button>
          <Button
            href={buildTelUrl(siteConfig.contact.phone)}
            variant="dark"
            className="h-11 w-full border border-white/20 px-5 text-[13.5px] sm:w-auto"
          >
            Call us
          </Button>
        </div>
      </div>
    </motion.aside>
  );
}
