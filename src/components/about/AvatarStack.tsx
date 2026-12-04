"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { DiscoverAvatar } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";

type AvatarStackProps = {
  avatars: readonly DiscoverAvatar[];
  href: string;
};

function AvatarItem({
  avatar,
  index,
}: {
  avatar: DiscoverAvatar;
  index: number;
}) {
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const cfg = DISCOVER_MOTION.avatars;

  return (
    <motion.span
      initial={
        prefersReducedMotion ? false : { opacity: 0, scale: cfg.initialScale }
      }
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={DISCOVER_VIEWPORT}
      transition={{
        ...cfg.spring,
        delay: prefersReducedMotion
          ? 0
          : cfg.baseDelay + index * cfg.stagger,
      }}
      className="relative inline-flex size-10 aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#CBD5E1] ring-2 ring-white shadow-xs will-change-transform"
    >
      {!imageError ? (
        <Image
          src={avatar.src}
          alt={avatar.alt}
          fill
          sizes="40px"
          onError={() => setImageError(true)}
          className="object-cover"
        />
      ) : (
        <span
          aria-label={avatar.alt}
          className="flex h-full w-full items-center justify-center text-[12px] font-semibold text-brand-navy"
        >
          {avatar.initials}
        </span>
      )}
    </motion.span>
  );
}

/**
 * Overlapping stack of 3 circular avatars linking to buyer reviews.
 */
export function AvatarStack({ avatars, href }: AvatarStackProps) {
  return (
    <Link
      href={href}
      aria-label="Read buyer and seller reviews"
      className="inline-flex items-center -space-x-2 rounded-full transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
    >
      {avatars.map((avatar, index) => (
        <AvatarItem key={avatar.src} avatar={avatar} index={index} />
      ))}
    </Link>
  );
}

