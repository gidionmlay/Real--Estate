"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { FaqItemData } from "@/data/faqs";
import { MOTION_EASE_OUT } from "@/lib/motion";

type FaqItemProps = {
  item: FaqItemData;
  open: boolean;
  index: number;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
};

export function FaqItem({
  item,
  open,
  index,
  buttonRef,
  onToggle,
  onKeyDown,
}: FaqItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const buttonId = `faq-button-${item.id}`;
  const answerId = `faq-answer-${item.id}`;

  return (
    <motion.div
      id={`faq-${item.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.45,
        delay: prefersReducedMotion ? 0 : 0.06 * index,
        ease: MOTION_EASE_OUT,
      }}
      className="group rounded-[20px] border border-[rgba(15,30,46,0.08)] bg-surface-white px-[18px] transition-[border-color] duration-200 hover:border-[rgba(15,30,46,0.22)] md:px-6"
    >
      <h3>
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={onToggle}
          onKeyDown={onKeyDown}
          className="flex min-h-[56px] w-full items-center justify-between gap-5 py-5 text-left text-[16px] font-medium leading-snug text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy md:text-[18px]"
        >
          <span>{item.question}</span>
          <span
            aria-hidden="true"
            className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] md:size-9 ${
              open
                ? "rotate-45 bg-brand-navy text-white"
                : "bg-surface-section text-brand-navy"
            } ${prefersReducedMotion ? "duration-0" : "duration-250"}`}
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </span>
        </button>
      </h3>

      <div
        id={answerId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
      >
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{
                height: { duration: prefersReducedMotion ? 0 : 0.3, ease: MOTION_EASE_OUT },
                opacity: { duration: prefersReducedMotion ? 0 : 0.2 },
              }}
              className="overflow-hidden"
            >
              <div className="max-w-[62ch] space-y-2 pb-5 pt-0 text-[15px] leading-[1.65] text-[#3E4F5F] md:pr-14">
                {item.answer.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
