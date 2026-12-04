"use client";

import { useEffect, useState } from "react";
import { getImageProps, type ImageProps } from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { DISCOVER_MOTION } from "@/lib/motion";
import type { RefObject } from "react";

export function DiscoverBackground({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const [staticBackground, setStaticBackground] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const update = () => setStaticBackground(!desktopQuery.matches);
    update();
    desktopQuery.addEventListener("change", update);
    return () => desktopQuery.removeEventListener("change", update);
  }, []);

  const common = {
    alt: "",
    sizes: "100vw",
    loading: "lazy",
  } satisfies Partial<ImageProps>;

  const { props: desktop } = getImageProps({
    ...common,
    src: "/images/discover/bg-desktop.webp",
    width: 2000,
    height: 1125,
    quality: 70,
  });

  const {
    props: { srcSet: mobileSrcSet, ...mobileRest },
  } = getImageProps({
    ...common,
    src: "/images/discover/bg-mobile.webp",
    width: 900,
    height: 1400,
    quality: 70,
  });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion || staticBackground
      ? ["0%", "0%"]
      : DISCOVER_MOTION.background.yRangeDesktop
  );

  return (
    <div
      aria-hidden="true"
      className="discover-background pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        style={{ y }}
        className="discover-background-image absolute -inset-y-[8%] inset-x-0 will-change-transform"
      >
        <picture className="absolute inset-0 block h-full w-full">
          <source media="(min-width: 768px)" srcSet={desktop.srcSet} />
          <source media="(max-width: 767px)" srcSet={mobileSrcSet} />
          <img
            {...mobileRest}
            src="/images/discover/bg-mobile.webp"
            className="h-full w-full object-cover object-[50%_40%]"
            width={900}
            height={1400}
          />
        </picture>
      </motion.div>

      <div className="discover-light-wash absolute inset-0" />
      <div className="discover-edge-top absolute inset-x-0 top-0 h-40" />
      <div className="discover-edge-bottom absolute inset-x-0 bottom-0 h-40" />
    </div>
  );
}
