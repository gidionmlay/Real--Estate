"use client";

import { motion, useReducedMotion } from "motion/react";
import { AccentText } from "@/components/enquiry/AccentText";
import { MOTION_EASE_OUT } from "@/lib/motion";

export function EnquiryHeadline() {
  const prefersReducedMotion = useReducedMotion();
  const words = ["Let's", "find"];

  return (
    <motion.p
      aria-hidden="true"
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08 } },
      }}
      className="mt-10 text-center text-[clamp(40px,12vw,64px)] font-medium leading-[0.98] tracking-[-0.04em] text-white lg:mt-14 lg:whitespace-nowrap lg:text-[clamp(48px,8vw,120px)]"
    >
      {words.map((word) => (
        <motion.span
          key={word}
          variants={{
            hidden: { opacity: 0, y: 40 },
            visible: { opacity: 1, y: 0, transition: { duration: prefersReducedMotion ? 0 : 0.55, ease: MOTION_EASE_OUT } },
          }}
          className="mr-[0.18em] inline-block"
        >
          {word}
        </motion.span>
      ))}
      <motion.span
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : 0.16, ease: MOTION_EASE_OUT } },
        }}
        className="inline-block"
      >
        <AccentText>your</AccentText>
      </motion.span>{" "}
      <motion.span
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : 0.24, ease: MOTION_EASE_OUT } },
        }}
        className="inline-block"
      >
        plot
      </motion.span>
    </motion.p>
  );
}
