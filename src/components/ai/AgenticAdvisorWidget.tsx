"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Layers,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AgentActionPayload,
  AgentRecommendationItem,
  AgentReplyResponse,
} from "@/app/api/ai/agent/route";

type ChatTurn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendations?: AgentRecommendationItem[];
  actions?: AgentActionPayload[];
  whatsappUrl?: string;
};

const QUICK_PROMPTS = [
  "400 m² plots under 30M TZS",
  "What house fits on 400 vs 800 m²?",
  "Plots near tarmac in Arusha",
  "Coastal plots in Dar or Zanzibar",
];

export function AgenticAdvisorWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm your AI Land & 3D Architecture Advisor (English & Kiswahili). Ask me to sort plots by budget/location, check what fits on 400 or 800 m², or send a shortlist to WhatsApp.",
      whatsappUrl:
        "https://wa.me/255754123456?text=Hello%20Kelly's%20Real%20Estate%2C%20I'd%20like%20help%20choosing%20a%20plot.",
    },
  ]);

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  // Clear mobile bottom contact/quote bars on detail pages
  const hasMobileBottomBar =
    (pathname.startsWith("/plots/") && pathname !== "/plots") ||
    (pathname.startsWith("/projects/") && pathname !== "/projects");

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setTurns((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = (await res.json()) as AgentReplyResponse & { error?: string };
      if (res.ok && data.ok) {
        setTurns((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.reply,
            recommendations: data.recommendations,
            actions: data.actions,
            whatsappUrl: data.whatsappUrl,
          },
        ]);
      } else {
        setTurns((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text: "I couldn't reach the advisor right now—you can also chat directly with our team on WhatsApp below.",
            whatsappUrl: "https://wa.me/255754123456",
          },
        ]);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Connection interrupted—tap below to continue directly on WhatsApp.",
          whatsappUrl: "https://wa.me/255754123456",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void sendPrompt(input);
  }

  const latestWaUrl =
    [...turns].reverse().find((t) => t.whatsappUrl)?.whatsappUrl ??
    "https://wa.me/255754123456";

  return (
    <>
      {/* Floating Launcher Pill */}
      {!open && (
        <div
          style={{
            marginBottom: "env(safe-area-inset-bottom, 0px)",
          }}
          className={`fixed right-4 sm:right-6 z-40 transition-all ${
            hasMobileBottomBar ? "bottom-24 lg:bottom-6" : "bottom-5 sm:bottom-6"
          }`}
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open AI Land Advisor and WhatsApp Concierge"
            className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-brand-navy pl-3.5 pr-4 sm:pr-5 py-2.5 text-white shadow-[0_12px_32px_rgba(15,30,46,0.38)] ring-1 ring-amber-300/40 transition-transform duration-200 hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-brand-navy">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[13px] sm:text-[13.5px] font-semibold tracking-[-0.01em]">
              AI Land Advisor
            </span>
          </button>
        </div>
      )}

      {/* Responsive Chat & Agentic Action Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="AI Land Advisor and WhatsApp Concierge"
          className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 z-50 flex max-h-[82svh] sm:h-[580px] sm:w-[400px] flex-col overflow-hidden rounded-[24px] bg-surface-white shadow-[0_20px_60px_rgba(10,20,32,0.35)] ring-1 ring-black/10"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-brand-navy px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-brand-navy">
                <Bot className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[14.5px] font-semibold">
                  AI Land &amp; 3D Advisor
                </h2>
                <p className="truncate text-[11px] text-amber-300">
                  Smart Plot Search · 3D Fit · WhatsApp Sync
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={latestWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Continue conversation on WhatsApp"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-emerald-600 px-3 text-[11.5px] font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Advisor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 bg-surface-section/60 plots-scroll-area">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${
                  turn.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-[18px] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    turn.role === "user"
                      ? "bg-brand-navy text-white rounded-br-xs"
                      : "bg-white text-ink-primary shadow-xs ring-1 ring-black/[0.06] rounded-bl-xs"
                  }`}
                >
                  {turn.text}
                </div>

                {/* Agentic UI Navigation Buttons */}
                {turn.actions && turn.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {turn.actions.map((act) => (
                      <button
                        key={act.href}
                        type="button"
                        onClick={() => {
                          router.push(act.href);
                          setOpen(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-[11.5px] font-bold text-brand-navy shadow-xs hover:bg-amber-300 cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{act.label}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Matched Projects & Plots Cards */}
                {turn.recommendations && turn.recommendations.length > 0 && (
                  <div className="mt-2.5 w-full space-y-2">
                    {turn.recommendations.map((rec) => (
                      <Link
                        key={`${rec.kind}-${rec.id}`}
                        href={rec.href}
                        onClick={() => setOpen(false)}
                        className="block rounded-[14px] bg-white p-3 shadow-xs ring-1 ring-black/[0.07] hover:ring-brand-navy transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-brand-navy/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-brand-navy">
                            {rec.kind === "project" ? "Estate Project" : "Plot"}
                          </span>
                          <span className="text-[12px] font-bold text-brand-navy tabular-nums">
                            {rec.priceLabel}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[13px] font-semibold text-brand-navy">
                          {rec.title}
                        </p>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[11.5px] text-ink-muted">
                          <span className="truncate">{rec.location}</span>
                          <span className="shrink-0 inline-flex items-center gap-1 font-medium text-brand-navy">
                            <Layers className="h-3 w-3" aria-hidden="true" />
                            {rec.sizeLabel}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 rounded-[16px] bg-white px-3.5 py-2.5 text-[12.5px] text-ink-muted ring-1 ring-black/[0.06]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-navy" />
                <span>Searching plots &amp; 3D suitability…</span>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-black/[0.06] bg-white px-3 py-2 plots-scroll-area">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void sendPrompt(qp)}
                className="shrink-0 rounded-full bg-surface-section px-3 py-1 text-[11.5px] font-medium text-brand-navy hover:bg-brand-navy hover:text-white transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-black/[0.08] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. '400 sqm in Arusha under 40M'…"
              className="min-w-0 flex-1 rounded-full border border-black/12 bg-surface-section/60 px-3.5 py-2.5 text-[13.5px] text-ink-primary placeholder:text-ink-muted focus:border-brand-navy focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-white hover:bg-brand-navy-hover disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
