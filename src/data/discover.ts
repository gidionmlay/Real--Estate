export type DiscoverStep = {
  n: string;
  title: string;
  text: string;
  image: string;
  alt: string;
};

export type DiscoverAvatar = {
  src: string;
  alt: string;
  initials: string;
};

export const discover = {
  label: "About",
  title: "Discover",
  watermark: "Kelly's",
  eyebrow: "A clearer way to buy land",
  heading: "We make buying land feel clear",
  body: "Kelly's Real Estate connects buyers and brokers over land in Tanzania, with prices in TZS and simple next steps. Every drawn boundary and stated area is indicative, not an official survey.",
  cta: { label: "Browse All Plots", href: "/plots" },
  reviewsHref: "/#reviews",
  building: {
    src: "/images/discover/building.jpg",
    alt: "Modern multi-storey residential architecture rising behind the land discovery steps",
  },
  avatars: [
    {
      src: "/images/discover/avatar-1.jpg",
      alt: "Verified Tanzanian land buyer portrait",
      initials: "AM",
    },
    {
      src: "/images/discover/avatar-2.jpg",
      alt: "Verified Kelly's Real Estate property advisor portrait",
      initials: "JN",
    },
    {
      src: "/images/discover/avatar-3.jpg",
      alt: "Verified plot seller portrait",
      initials: "RK",
    },
  ] satisfies DiscoverAvatar[],
  steps: [
    {
      n: "01",
      title: "Find your plot",
      text: "Search plots by area, type and budget, with prices in TZS.",
      image: "/images/discover/step-1.jpg",
      alt: "Sunlit minimalist terracotta walls representing residential plot discovery",
    },
    {
      n: "02",
      title: "Enquire or visit",
      text: "Call, WhatsApp or send a short form to book a site visit.",
      image: "/images/discover/step-2.jpg",
      alt: "Architectural courtyard framing an upcoming site visit",
    },
    {
      n: "03",
      title: "Reserve safely",
      text: "Deposit holds are illustrative. Terms are to be confirmed.",
      image: "/images/discover/step-3.jpg",
      alt: "Clean geometric concrete architecture symbolizing transparent plot reservation",
    },
  ] satisfies DiscoverStep[],
} as const;

