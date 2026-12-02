"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Loader2, Lock, Mail, Phone, Sparkles, User } from "lucide-react";

type SellerAuthFormProps = {
  mode: "login" | "register";
};

export function SellerAuthForm({ mode }: SellerAuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLogin = mode === "login";

  function fillDemoCredentials() {
    setEmail("seller@kellysrealestate.co.tz");
    setPassword("Password123!");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const payload = isLogin
        ? { email, password }
        : {
            email,
            password,
            name,
            companyName,
            phone,
            whatsapp: whatsapp.trim() || phone,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[460px] rounded-[24px] bg-surface-white p-7 sm:p-9 shadow-2xl ring-1 ring-black/[0.06]">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-navy">
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          Seller &amp; Developer Portal
        </span>
        <h1 className="mt-3 font-serif text-[32px] leading-[1.1] tracking-[-0.02em] text-brand-navy">
          {isLogin ? "Sign in to your dashboard" : "Create a seller account"}
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
          {isLogin
            ? "Upload land projects, set 400/800 sqm area budgets, and manage buyer quotes."
            : "Publish surveyed land projects like Kiseriani 2Km and receive instant buyer quotes."}
        </p>
      </div>

      {isLogin && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-[14px] border border-amber-400/35 bg-amber-50/80 px-4 py-3 text-[12.5px] text-amber-950">
          <div>
            <p className="font-semibold">Try the seeded demo seller</p>
            <p className="text-amber-900/80">
              Includes <strong>Kiseriani 2Km Project</strong> &amp; sample quotes
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="shrink-0 inline-flex items-center gap-1 rounded-full bg-brand-navy px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-brand-navy-hover transition-colors cursor-pointer"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Auto-fill
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <>
            <div>
              <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amina Mwangi"
                  className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 pl-10 pr-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                Company / Estate Developer Name
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Kiseriani Land Developers Ltd"
                  className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 pl-10 pr-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+255 754 000 000"
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 pl-10 pr-3 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                  WhatsApp (optional)
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as phone"
                  className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seller@company.co.tz"
              className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 pl-10 pr-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[12px] border border-black/12 bg-surface-section/60 py-2.5 pl-10 pr-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-brand-navy px-5 py-3 text-[14.5px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-navy-hover disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{isLogin ? "Signing in…" : "Creating account…"}</span>
            </>
          ) : (
            <>
              <span>{isLogin ? "Sign In to Dashboard" : "Create Seller Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-black/[0.08] pt-5 text-center text-[13.5px] text-ink-muted">
        {isLogin ? (
          <>
            New developer or land seller?{" "}
            <Link
              href="/register"
              className="font-semibold text-brand-navy underline underline-offset-4 hover:opacity-80"
            >
              Create seller account
            </Link>
          </>
        ) : (
          <>
            Already have a seller account?{" "}
            <Link
              href="/login"
              className="font-semibold text-brand-navy underline underline-offset-4 hover:opacity-80"
            >
              Sign in
            </Link>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-ink-muted">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        <span>Buyers never need an account to browse projects or get quotes.</span>
      </div>
    </div>
  );
}
