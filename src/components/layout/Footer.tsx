"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Home, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  const pathname = usePathname();

  // Keep Seller Workspace (/dashboard) clean & app-focused
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="bg-brand-navy text-white border-t border-white/10">
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 pt-14 pb-10 md:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/12 ring-1 ring-white/20">
                <Home className="h-4 w-4 text-amber-300" aria-hidden="true" />
              </span>
              <span className="text-[20px] font-semibold tracking-[-0.03em]">
                Kelly&apos;s Real Estate
              </span>
            </Link>
            <p className="max-w-sm text-[14px] leading-relaxed text-white/70">
              Verified land plots and master-planned estate projects across Tanzania—complete
              with satellite boundary mapping, 2D/3D architectural simulation, and instant quotes.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[12px] font-medium text-emerald-300 ring-1 ring-white/10">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Surveyed &amp; Title-Verified Parcels</span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              Explore
            </h2>
            <ul className="space-y-2.5 text-[14px] text-white/78">
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  Estate Projects
                </Link>
              </li>
              <li>
                <Link href="/plots" className="hover:text-white transition-colors">
                  All Land Plots
                </Link>
              </li>
              <li>
                <Link href="/plots?listing=sale" className="hover:text-white transition-colors">
                  Plots for Sale
                </Link>
              </li>
              <li>
                <Link href="/plots?listing=rent" className="hover:text-white transition-colors">
                  Commercial Leases
                </Link>
              </li>
            </ul>
          </div>

          {/* Featured Projects & Seller */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              Featured &amp; Sellers
            </h2>
            <ul className="space-y-2.5 text-[14px] text-white/78">
              <li>
                <Link
                  href="/projects/kiseriani-2km-project"
                  className="hover:text-white transition-colors"
                >
                  Kiseriani 2Km Project
                </Link>
              </li>
              <li>
                <Link
                  href="/projects/kigamboni-coastal-phase-1"
                  className="hover:text-white transition-colors"
                >
                  Kigamboni Coastal Phase 1
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-white transition-colors">
                  Tanzania Land Buying Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/list"
                  className="inline-flex items-center gap-1 font-medium text-amber-300 hover:text-amber-200 transition-colors"
                >
                  Seller &amp; Developer Portal
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              Direct Advisory
            </h2>
            <ul className="space-y-2.5 text-[13.5px] text-white/78">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/55" aria-hidden="true" />
                <span>Njiro Road, Arusha &amp; Masaki Peninsula, Dar es Salaam</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-white/55" aria-hidden="true" />
                <a href="tel:+255754123456" className="hover:text-white">
                  +255 754 123 456
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-white/55" aria-hidden="true" />
                <a href="mailto:advisory@kellysrealestate.co.tz" className="hover:text-white">
                  advisory@kellysrealestate.co.tz
                </a>
              </li>
            </ul>

            <a
              href="https://wa.me/255754123456?text=Hello%20Kelly's%20Real%20Estate%2C%20I'd%20like%20help%20finding%20a%20surveyed%20plot."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Kelly&apos;s Real Estate Tanzania. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/about" className="hover:text-white/85">
              About Us
            </Link>
            <Link href="/guides" className="hover:text-white/85">
              Due Diligence Guide
            </Link>
            <Link href="/contact" className="hover:text-white/85">
              Contact &amp; Offices
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
