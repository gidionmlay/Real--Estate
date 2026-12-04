"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AvatarStack } from "@/components/about/AvatarStack";
import { discover } from "@/data/discover";
import { MOTION_EASE_OUT } from "@/lib/motion";

export function FaqIntro() {
  const prefersReducedMotion = useReducedMotion();
  const introItems = [
    <span
      key="label"
      className="block text-[12px] font-medium tracking-[0.01em] text-ink-muted"
    >
      Your questions
    </span>,
    <h2
      key="heading"
      id="faq-heading"
      className="mt-3 text-[32px] font-normal leading-[1.06] tracking-[-0.03em] text-brand-navy md:text-[44px] lg:text-[48px]"
    >
      Frequently Asked
      <br />
      Questions
    </h2>,
    <p
      key="paragraph"
      className="mt-5 max-w-[300px] text-[14px] leading-[1.65] text-[#3E4F5F]"
    >
      Straight answers about buying land in Tanzania. Can&apos;t find yours? Ask a broker.
    </p>,
  ];

  return (
    <div className="lg:sticky lg:top-28 lg:self-start">
      {introItems.map((item, index) => (
        <motion.div
          key={index}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.1,
            delay: prefersReducedMotion ? 0 : 0.1 * index,
            ease: MOTION_EASE_OUT,
          }}
        >
          {item}
        </motion.div>
      ))}

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.1, delay: 0.3, ease: MOTION_EASE_OUT }}
        className="mt-6 flex items-center gap-3"
      >
        <AvatarStack avatars={discover.avatars} href="/contact" />
        <Link
          href="/contact"
          className="inline-flex items-center gap-1 text-[13.5px] font-medium text-brand-navy underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
        >
          Our brokers helping you
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </motion.div>
    </div>
  );
}
