"use client";

import Link from "next/link";
import { Home, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { FOOTER_LINKS } from "@/data/footerLinks";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/contact";
import { formatPhoneForDisplay, siteConfig } from "@/lib/siteConfig";
import { FooterNewsletter } from "@/components/layout/FooterNewsletter";
import { FooterWordmark } from "@/components/layout/FooterWordmark";
import { BackToTop } from "@/components/layout/BackToTop";
import { FooterColumnMotion } from "@/components/layout/FooterColumnMotion";

export function Footer() {
  const formattedPhone = formatPhoneForDisplay(siteConfig.phone);
  const whatsappUrl = siteConfig.social.whatsapp
    ? buildWhatsAppUrl(siteConfig.contact.whatsapp, "Hello Kelly's Real Estate, I'd like help finding a plot.")
    : "";

  return (
    <footer id="footer" className="relative z-20 -mt-8 rounded-t-[32px] bg-brand-navy text-white">
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 pb-8 pt-20 md:px-10 md:pt-20">
        <div className="footer-grid grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <FooterColumnMotion index={0} className="footer-grid-brand lg:col-span-4">
            <Link href="/" aria-label={`${siteConfig.name} home`} className="inline-flex min-h-11 items-center gap-2.5 rounded-[10px] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-badge-peach">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/10 ring-1 ring-white/20">
                <Home className="h-4 w-4 text-badge-peach" aria-hidden="true" />
              </span>
              <span className="text-[20px] font-semibold tracking-[-0.03em]">{siteConfig.name}</span>
            </Link>
            <p className="mt-4 max-w-[360px] text-[14px] leading-[1.65] text-white/65">
              Find the right plot across Tanzania, with clear prices in TZS and brokers you can reach directly.
            </p>

            <div className="mt-5 flex items-center gap-2">
              {siteConfig.social.x && (
                <a href={siteConfig.social.x} target="_blank" rel="noopener noreferrer" aria-label="Kelly's Real Estate on X" className="flex size-10 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">X</a>
              )}
              {siteConfig.social.instagram && (
                <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Kelly's Real Estate on Instagram" className="flex size-10 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">IG</a>
              )}
              {siteConfig.social.youtube && (
                <a href={siteConfig.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="Kelly's Real Estate on YouTube" className="flex size-10 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">YT</a>
              )}
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with Kelly's Real Estate on WhatsApp" className="flex size-10 items-center justify-center rounded-full bg-white/10 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"><MessageCircle className="h-4 w-4" aria-hidden="true" /></a>
              )}
            </div>
          </FooterColumnMotion>

          <FooterColumnMotion index={1} className="footer-grid-newsletter lg:col-span-3">
            <FooterNewsletter />
          </FooterColumnMotion>

          <FooterColumnMotion index={2} className="footer-grid-links lg:col-span-4">
            <div className="grid grid-cols-2 gap-6">
              {FOOTER_LINKS.map((group) => (
                <nav key={group.label} aria-label={`Footer ${group.label}`}>
                  <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/65">{group.label}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="group inline-flex min-h-11 items-center text-[14px] text-white/80 underline decoration-transparent underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </FooterColumnMotion>

          <FooterColumnMotion index={3} className="footer-grid-contact lg:col-span-3">
            <address className="not-italic">
              <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/65">Contact</h2>
              <dl className="mt-4 space-y-3 text-[13.5px]">
                {siteConfig.phone && (
                  <div>
                    <dt className="text-[11.5px] text-white/65">Phone</dt>
                    <dd className="mt-0.5"><a href={buildTelUrl(siteConfig.phone)} className="inline-flex min-h-11 items-center gap-2 text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"><Phone className="h-4 w-4" aria-hidden="true" />{formattedPhone}</a></dd>
                  </div>
                )}
                {siteConfig.email && (
                  <div>
                    <dt className="text-[11.5px] text-white/65">Email</dt>
                    <dd className="mt-0.5"><a href={`mailto:${siteConfig.email}`} className="inline-flex min-h-11 items-center gap-2 break-all text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{siteConfig.email}</a></dd>
                  </div>
                )}
                {siteConfig.address && (
                  <div>
                    <dt className="text-[11.5px] text-white/65">Office</dt>
                    <dd className="mt-0.5 flex min-h-11 items-center gap-2 text-white/80"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{siteConfig.address}</dd>
                  </div>
                )}
                {siteConfig.hours && (
                  <div>
                    <dt className="text-[11.5px] text-white/65">Hours</dt>
                    <dd className="mt-0.5 flex min-h-11 items-center text-white/80">{siteConfig.hours}</dd>
                  </div>
                )}
              </dl>
            </address>
          </FooterColumnMotion>
        </div>

        <FooterWordmark />

        <div className="mt-2 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-[12.5px] text-white/65 md:flex-row md:items-center md:justify-between md:text-left">
          <p className="md:flex-1">© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <p className="md:flex-1 md:text-center">
            Listings and boundaries shown are indicative, not an official survey.{siteConfig.isSampleData ? " Sample data." : ""}
          </p>
          <div className="md:flex md:flex-1 md:justify-end"><BackToTop /></div>
        </div>
      </div>
    </footer>
  );
}
