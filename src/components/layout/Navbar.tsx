"use client";

import { useState } from "react";
import Link from "next/link";
import { Home, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
  { label: "Plots", href: "/plots" },
  { label: "About", href: "/about" },
  { label: "Guides", href: "/guides" },
  { label: "Contact", href: "/contact" },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="relative z-30 w-full pt-5 sm:pt-6">
      <div className="relative mx-auto flex w-full max-w-[var(--spacing-container-max)] items-center justify-between px-6 md:px-10">
        {/* Brand logo — left-aligned with container edge */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-hero-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm"
        >
          <Home
            className="h-[22px] w-[22px] shrink-0 fill-current"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] leading-none">
            Kelly&apos;s Real Estate
          </span>
        </Link>

        {/* Center navigation links — centered on the page on md+ */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex md:absolute md:left-1/2 md:-translate-x-1/2 items-center gap-10"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[16px] font-medium text-hero-text transition-opacity duration-200 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right CTA button on md+ */}
        <div className="hidden md:block">
          <Button
            href="/list"
            variant="light"
            className="px-9 py-4 text-[15px] leading-none shadow-sm"
          >
            List plots
          </Button>
        </div>

        {/* Mobile hamburger menu button (<768px) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex md:hidden items-center justify-center rounded-[var(--radius-button)] bg-white/15 p-2.5 text-hero-text backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden mx-6 mt-3 rounded-2xl bg-brand-navy/95 p-5 shadow-xl backdrop-blur-md border border-white/15"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-[16px] font-medium text-hero-text transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-white/15">
              <Button
                href="/list"
                variant="light"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 text-[15px]"
              >
                List plots
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

