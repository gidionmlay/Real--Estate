"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Home, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Projects", href: "/projects" },
  { label: "Plots", href: "/plots" },
  { label: "About", href: "/about" },
  { label: "Guides", href: "/guides" },
  { label: "Contact", href: "/contact" },
] as const;

type NavbarProps = {
  /**
   * Set true when rendered over a full-bleed dark hero image (e.g. HomePage Hero).
   * When false (default), renders a solid navy top bar and reserves layout height
   * so page content below never shifts or hides under the fixed header.
   */
  overlay?: boolean;
};

function DesktopNavLinksInner() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-4 py-1.5 text-[14px] font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              isActive
                ? "bg-white text-brand-navy shadow-xs font-semibold"
                : "text-white/88 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function DesktopNavLinksFallback() {
  return (
    <>
      {NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="rounded-full px-4 py-1.5 text-[14px] font-medium text-white/88 hover:bg-white/10 hover:text-white transition-all duration-200"
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function Navbar({ overlay = false }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollYRef = useRef(0);

  // Smart scroll listener: hide on scroll down, stick immediately on scroll up
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setScrolled(window.scrollY > 24);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentY = Math.max(0, window.scrollY);
        const delta = currentY - lastScrollYRef.current;

        setScrolled(currentY > 24);

        if (currentY <= 48 || mobileMenuOpen) {
          setHidden(false);
        } else if (delta > 8 && currentY > 96) {
          // Scrolling down past threshold -> hide navbar cleanly
          setHidden(true);
        } else if (delta < -5) {
          // Scrolling up -> reveal & stick navbar immediately
          setHidden(false);
        }

        lastScrollYRef.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileMenuOpen]);

  const showGlassBg = !overlay || scrolled || mobileMenuOpen;

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ease-out will-change-transform ${
          hidden && !mobileMenuOpen
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        } ${
          showGlassBg
            ? "bg-brand-navy/92 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(8,16,26,0.26)] py-3.5"
            : "bg-transparent py-5 sm:py-6"
        }`}
      >
        <div className="mx-auto flex w-full max-w-[var(--spacing-container-max)] items-center justify-between gap-4 px-4 sm:px-6 md:px-10">
          {/* Brand logo */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-hero-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-white/12 ring-1 ring-white/20">
              <Home
                className="h-4 w-4 shrink-0 text-amber-300"
                strokeWidth={2}
                aria-hidden="true"
              />
            </span>
            <span className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.03em] leading-none">
              Kelly&apos;s Real Estate
            </span>
          </Link>

          {/* Center navigation links — Suspense-wrapped for Next.js 16 Cache Components */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-1 ring-1 ring-white/10 backdrop-blur-md"
          >
            <Suspense fallback={<DesktopNavLinksFallback />}>
              <DesktopNavLinksInner />
            </Suspense>
          </nav>

          {/* Right CTA button on lg+ */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              href="/list"
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-white px-5 py-2.5 text-[13.5px] font-semibold text-brand-navy shadow-sm transition-all duration-200 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Seller Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile & Tablet (<1024px) right controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/projects"
              className="hidden sm:inline-flex items-center rounded-full bg-white/12 px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Projects
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/14 text-hero-text ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-white/24 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet dropdown menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="lg:hidden mx-4 sm:mx-6 mt-3 rounded-[20px] bg-brand-navy/98 p-4 shadow-2xl backdrop-blur-xl border border-white/15"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-[12px] px-3.5 py-2.5 text-[15px] font-medium text-hero-text transition-colors hover:bg-white/10"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                </Link>
              ))}
              <div className="mt-2 pt-3 border-t border-white/12">
                <Link
                  href="/list"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-surface-white py-3 text-[14.5px] font-semibold text-brand-navy hover:bg-amber-300 transition-colors"
                >
                  <span>Seller &amp; Developer Portal</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Reserve exact header height when not overlaid on a full-bleed hero */}
      {!overlay && <div aria-hidden="true" className="h-[64px]" />}
    </>
  );
}
