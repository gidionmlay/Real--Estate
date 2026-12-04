import type { Transition } from "motion/react";

/**
 * Centralized motion configuration for the Discover section.
 * All animation durations, easings, springs, staggers, and parallax ranges live here
 * so every effect is easy to tune or disable.
 */
export const MOTION_EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const FRAMER_SPRING: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 60,
  mass: 1,
};

export const DISCOVER_VIEWPORT = {
  once: true,
  amount: 0.3,
} as const;

export const DISCOVER_MOTION = {
  /** Full-bleed aerial photo parallax */
  background: {
    yRangeDesktop: ["-5%", "5%"] as [string, string],
  },

  /** Giant brand watermark vertical parallax and entry fade */
  watermark: {
    yRangeDesktop: [-60, 60] as [number, number],
    yRangeMobile: [-18, 18] as [number, number],
    opacityInputRange: [0, 0.22, 1] as [number, number, number],
    opacityOutputRange: [0, 0.38, 0.38] as [number, number, number],
    finalOpacity: 0.38,
  },

  /** Centered "About" + "Discover" header reveal */
  header: {
    initialY: 24,
    duration: 0.6,
    stagger: 0.08,
    ease: MOTION_EASE_OUT,
  },

  /** Left column numbered step cards + sticky stack scroll reveal */
  stepCard: {
    initialY: 60,
    initialX: 20,
    initialScale: 0.96,
    duration: 0.7,
    stagger: 0.15,
    ease: MOTION_EASE_OUT,
    imageInitialScale: 1.1,
    hoverLiftY: -4,
    hoverImageScale: 1.04,
    hoverTransition: {
      duration: 0.25,
      ease: MOTION_EASE_OUT,
    } satisfies Transition,
    /** Sticky top base offset (px) and per-card incremental stack peek (px) */
    stackBaseTopPx: 112,
    stackStepOffsetPx: 18,
    /** Subtle depth scale-down as subsequent cards stack over earlier cards */
    stackTargetScaleStep: 0.035,
  },

  /** Center tall building parallax & entry reveal */
  building: {
    yRangeDesktop: [-40, 40] as [number, number],
    yRangeMobile: [0, 0] as [number, number],
    initialY: 32,
    duration: 0.85,
    ease: MOTION_EASE_OUT,
  },

  /** Right column eyebrow, heading, body, and CTA stagger */
  intro: {
    initialY: 24,
    initialX: -20,
    headingInitialX: -30,
    duration: 0.65,
    stagger: 0.1,
    ease: MOTION_EASE_OUT,
  },

  /** Overlapping avatar stack pop-in */
  avatars: {
    initialScale: 0.75,
    stagger: 0.08,
    baseDelay: 0.25,
    spring: FRAMER_SPRING,
  },

  /** Circular dark navy CTA button hover feedback */
  ctaButton: {
    hoverScale: 1.05,
    arrowHoverRotate: -45,
    transition: {
      duration: 0.22,
      ease: MOTION_EASE_OUT,
    } satisfies Transition,
  },
} as const;

/**
 * Motion configuration for the Explore Areas section.
 */
export const AREAS_MOTION = {
  cardReveal: {
    initialY: 40,
    duration: 0.65,
    stagger: 0.12,
    ease: MOTION_EASE_OUT,
    viewport: {
      once: true,
      amount: 0.25,
    } as const,
  },

  areaCardHover: {
    imageScale: 1.05,
    nameShiftY: -2,
    transition: {
      duration: 0.28,
      ease: MOTION_EASE_OUT,
    } satisfies Transition,
  },
} as const;

/**
 * Motion configuration for the Plot Detail page (/plots/[id]).
 * Light, transform/opacity-only transitions that respect prefers-reduced-motion.
 */
export const PLOT_DETAIL_MOTION = {
  galleryCrossfade: {
    duration: 0.3,
    ease: MOTION_EASE_OUT,
  } satisfies Transition,

  lightboxBackdrop: {
    duration: 0.2,
    ease: MOTION_EASE_OUT,
  } satisfies Transition,

  lightboxContent: {
    initialScale: 0.96,
    duration: 0.24,
    ease: MOTION_EASE_OUT,
  },

  sectionReveal: {
    initialY: 24,
    duration: 0.48,
    ease: MOTION_EASE_OUT,
    viewport: {
      once: true,
      amount: 0.15,
    } as const,
  },

  contactSuccess: {
    initialScale: 0.94,
    duration: 0.28,
    ease: MOTION_EASE_OUT,
  },
} as const;

/**
 * Motion configuration for the Estate Projects section on the home page.
 * Animates only transform and opacity and respects prefers-reduced-motion.
 */
export const ESTATE_PROJECTS_MOTION = {
  reveal: {
    initialY: 32,
    duration: 0.55,
    stagger: 0.12,
    ease: MOTION_EASE_OUT,
    viewport: {
      once: true,
      amount: 0.2,
    } as const,
  },

  chipPill: {
    duration: 0.25,
    ease: MOTION_EASE_OUT,
  } satisfies Transition,

  priceCountUpDurationMs: 500,
} as const;

/**
 * Motion configuration for the FAQ section on the home page.
 */
export const FAQ_MOTION = {
  introReveal: {
    initialY: 24,
    duration: 0.1,
    stagger: 0.1,
    ease: MOTION_EASE_OUT,
    viewport: {
      once: true,
      amount: 0.25,
    } as const,
  },
  accordionReveal: {
    initialY: 24,
    duration: 0.45,
    stagger: 0.06,
    ease: MOTION_EASE_OUT,
  },
  answer: {
    duration: 0.3,
    ease: MOTION_EASE_OUT,
  },
  stillAsking: {
    duration: 0.45,
    ease: MOTION_EASE_OUT,
  },
} as const;

/** Motion configuration for the final Plot Enquiry section. */
export const ENQUIRY_MOTION = {
  backgroundParallax: {
    desktopYRange: ["-4%", "4%"] as [string, string],
  },
  headerReveal: {
    initialY: 24,
    duration: 0.6,
    ease: MOTION_EASE_OUT,
  },
  cardReveal: {
    initialY: 48,
    initialScale: 0.98,
    duration: 0.8,
    ease: MOTION_EASE_OUT,
  },
  fieldReveal: {
    initialY: 12,
    duration: 0.35,
    stagger: 0.06,
    ease: MOTION_EASE_OUT,
  },
  headlineReveal: {
    initialY: 40,
    duration: 0.55,
    stagger: 0.08,
    ease: MOTION_EASE_OUT,
  },
  success: {
    duration: 0.28,
    initialScale: 0.96,
    ease: MOTION_EASE_OUT,
  },
} as const;

/**
 * Motion configuration for the footer.
 */
export const FOOTER_MOTION = {
  columnReveal: {
    initialY: 24,
    duration: 0.55,
    stagger: 0.08,
    ease: MOTION_EASE_OUT,
  },
  wordmarkReveal: {
    initialYPercent: 40,
    duration: 0.9,
    ease: MOTION_EASE_OUT,
  },
} as const;

