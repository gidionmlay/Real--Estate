export type FooterLinkGroup = {
  label: string;
  links: readonly { label: string; href: string }[];
};

export const FOOTER_LINKS: readonly FooterLinkGroup[] = [
  {
    label: "Explore",
    links: [
      { label: "Plots", href: "/plots" },
      { label: "Estate projects", href: "/projects" },
      { label: "About", href: "/about" },
      { label: "Guides", href: "/guides" },
    ],
  },
  {
    label: "Support",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "FAQs", href: "/#faq" },
      { label: "List your plots", href: "/list" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
] as const;
