"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FooterNewsletter() {
  const startedAtRef = useRef(0);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalized)) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setStatus("loading");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalized,
          website: honeypot,
          elapsedMs: startedAtRef.current ? Date.now() - startedAtRef.current : 10_000,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setStatus("idle");
        window.requestAnimationFrame(() => liveRef.current?.focus());
        return;
      }

      setStatus("success");
      window.requestAnimationFrame(() => liveRef.current?.focus());
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("idle");
      window.requestAnimationFrame(() => liveRef.current?.focus());
    }
  };

  if (status === "success") {
    return (
      <div aria-live="polite">
        <p ref={liveRef} tabIndex={-1} className="text-[14px] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">
          Thanks. You're on the list.
        </p>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={submit} noValidate aria-label="Newsletter signup">
        <label htmlFor="footer-newsletter-email" className="mb-2 block text-[13px] font-medium text-white">
          Get plot updates
        </label>
        <div className="flex h-12 items-center rounded-full border border-white/15 bg-white/10 px-1.5 pl-4">
          <span className="sr-only">Email address</span>
          <input
            id="footer-newsletter-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError("");
            }}
            placeholder="Email address"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "footer-newsletter-error" : "footer-newsletter-note"}
            className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            aria-label="Subscribe to plot updates"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-white text-brand-navy transition-transform hover:translate-x-0.5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"
          >
            {status === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="sr-only" aria-hidden="true">
          <label htmlFor="footer-newsletter-website">Website</label>
          <input
            id="footer-newsletter-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        {error && (
          <p
            ref={liveRef}
            id="footer-newsletter-error"
            tabIndex={-1}
            role="alert"
            className="mt-2 text-[12.5px] text-badge-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach"
          >
            {error}
          </p>
        )}

        <p id="footer-newsletter-note" className="mt-2 text-[11.5px] leading-[1.5] text-white/65">
          Occasional updates on new plots. Unsubscribe anytime.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-badge-peach">
            Privacy Policy
          </Link>
        </p>
      </form>
    </div>
  );
}
