"use client";

import { motion, useReducedMotion } from "motion/react";
import { EnquiryBackground } from "@/components/enquiry/EnquiryBackground";
import { EnquiryCard } from "@/components/enquiry/EnquiryCard";
import { EnquiryHeadline } from "@/components/enquiry/EnquiryHeadline";
import { MOTION_EASE_OUT } from "@/lib/motion";

export function EnquirySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="enquiry"
      aria-labelledby="enquiry-heading"
      className="relative isolate min-h-[900px] overflow-hidden py-20 md:py-24"
    >
      <EnquiryBackground />
      <div className="relative z-10 mx-auto w-full max-w-[var(--spacing-container-max)] px-0 md:px-10">
        <motion.header
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: MOTION_EASE_OUT }}
          className="text-center"
        >
          <span className="text-[12px] font-medium text-white/80">Message</span>
          <h2
            id="enquiry-heading"
            className="mt-2 text-[44px] font-medium leading-[1.05] tracking-[-0.03em] text-white md:text-[48px]"
          >
            Plot enquiry
          </h2>
        </motion.header>

        <div className="mt-8 md:mt-9">
          <EnquiryCard />
        </div>

        <EnquiryHeadline />
      </div>
    </section>
  );
}
