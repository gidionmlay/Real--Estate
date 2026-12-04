"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function EnquiryBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0.55, 1], ["-4%", "4%"]);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <motion.div
        style={prefersReducedMotion ? undefined : { y }}
        className="absolute -inset-[5%] hidden md:block"
      >
        <Image
          src="/images/enquiry/bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 md:hidden">
        <Image
          src="/images/enquiry/bg-mobile.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,46,0.25)_0%,rgba(15,30,46,0.10)_48%,rgba(15,30,46,0.35)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#f5f6f7] to-transparent" />
    </div>
  );
}
