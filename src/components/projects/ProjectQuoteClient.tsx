"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  Layers,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  ArchitecturalBudgetTier,
  SerializedProject,
  SerializedProjectPlot,
} from "@/types/project";
import {
  buildProjectQuoteWhatsAppUrl,
  calculateProjectQuote,
  formatMoney,
  formatMoneyCompact,
} from "@/lib/quoteMath";
import { PlotMap } from "@/components/plot-detail/PlotMap";
import { PlotArchitectureStudio } from "@/components/visualizer/PlotArchitectureStudio";
import {
  ARCHITECTURE_PRESETS,
  type ArchitecturePresetId,
} from "@/lib/architecturePresets";

export function ProjectQuoteClient({
  project,
}: {
  project: SerializedProject;
}) {
  const availablePlots = useMemo(
    () => project.plots.filter((p) => p.status === "available"),
    [project.plots]
  );

  const [sizeFilter, setSizeFilter] = useState<number | "all">("all");
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(
    availablePlots[0]?.id ?? null
  );
  const [paymentPlan, setPaymentPlan] = useState<"cash" | "installment">(
    "installment"
  );
  const [selectedTierId, setSelectedTierId] = useState<string | null>(
    project.budgetTiers[0]?.id ?? null
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Buyer quote submission state
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<{
    quoteId: string;
    whatsappUrl: string;
  } | null>(null);

  const filteredPlots = useMemo(() => {
    if (sizeFilter === "all") return project.plots;
    return project.plots.filter((p) => p.sizeSqm === sizeFilter);
  }, [project.plots, sizeFilter]);

  const selectedPlot: SerializedProjectPlot | null = useMemo(
    () => project.plots.find((p) => p.id === selectedPlotId) ?? null,
    [project.plots, selectedPlotId]
  );

  const effectiveSizeSqm =
    selectedPlot?.sizeSqm ??
    (sizeFilter !== "all" ? sizeFilter : project.allowedPlotSizes[0] ?? 400);

  const compatibleTiers: ArchitecturalBudgetTier[] = useMemo(
    () => project.budgetTiers.filter((t) => t.minSqm <= effectiveSizeSqm),
    [project.budgetTiers, effectiveSizeSqm]
  );

  const activeBuildTier: ArchitecturalBudgetTier | null = useMemo(() => {
    if (!selectedTierId) return null;
    return compatibleTiers.find((t) => t.id === selectedTierId) ?? null;
  }, [compatibleTiers, selectedTierId]);

  const quote = useMemo(
    () =>
      calculateProjectQuote({
        sizeSqm: effectiveSizeSqm,
        explicitPlotPrice: selectedPlot?.price ?? null,
        pricePerSqm: project.pricePerSqm,
        surveyFee: project.surveyFee,
        depositPercent: project.depositPercent,
        installmentMonths: project.installmentMonths,
        paymentPlan,
        buildTier: activeBuildTier,
        currency: project.currency,
      }),
    [effectiveSizeSqm, selectedPlot, project, paymentPlan, activeBuildTier]
  );

  const instantWhatsAppUrl = useMemo(
    () =>
      buildProjectQuoteWhatsAppUrl({
        whatsapp: project.seller.whatsapp,
        projectName: project.name,
        area: project.area,
        region: project.region,
        plotCode: selectedPlot?.plotCode ?? null,
        sizeSqm: quote.sizeSqm,
        paymentPlan,
        landTotal: quote.landTotal,
        feesTotal: quote.feesTotal,
        buildTierName: activeBuildTier?.name ?? null,
        estimatedBuildCost: activeBuildTier ? quote.estimatedBuildCost : null,
        grandTotal: quote.grandTotal,
        currency: project.currency,
        buyerName: buyerName.trim() || undefined,
      }),
    [project, selectedPlot, quote, paymentPlan, activeBuildTier, buyerName]
  );

  const gallery =
    project.images.length > 0
      ? project.images
      : [{ url: project.coverImage, caption: project.name }];
  const currentImg = gallery[activeImageIdx] ?? gallery[0];

  async function handleSubmitQuote(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          plotId: selectedPlot?.id ?? null,
          selectedSizeSqm: effectiveSizeSqm,
          paymentPlan,
          buildTierId: activeBuildTier?.id ?? null,
          buyerName,
          buyerPhone,
          buyerEmail: buyerEmail.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        quoteId?: string;
        whatsappUrl?: string;
      };

      if (!res.ok || !data.ok || !data.quoteId) {
        setError(data.error || "Could not submit your quote request.");
        setSubmitting(false);
        return;
      }

      setSubmittedQuote({
        quoteId: data.quoteId,
        whatsappUrl: data.whatsappUrl || instantWhatsAppUrl,
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left 7 columns: Gallery, Plot Picker, Build Concepts & Map */}
      <div className="lg:col-span-7 space-y-7">
        {/* Gallery */}
        <section className="overflow-hidden rounded-[24px] bg-surface-white p-3 shadow-xs ring-1 ring-black/[0.06]">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-brand-navy/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentImg.url}
              alt={currentImg.caption || project.name}
              className="h-full w-full object-cover"
            />
            {currentImg.lat && currentImg.lng && (
              <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/85 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-sm">
                <Compass className="h-3.5 w-3.5 text-amber-300" />
                GPS: {currentImg.lat.toFixed(4)}, {currentImg.lng.toFixed(4)}
                {currentImg.widthM && currentImg.lengthM
                  ? ` · ${currentImg.widthM}m × ${currentImg.lengthM}m`
                  : ""}
              </div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[10px] ring-2 transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? "ring-brand-navy"
                      : "ring-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption || `Photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Project Overview */}
        <section className="rounded-[24px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-muted">
            <span className="inline-flex items-center gap-1 font-semibold text-brand-navy">
              <MapPin className="h-3.5 w-3.5" />
              {project.area}, {project.region}
            </span>
            <span>·</span>
            <span>{project.distanceToMainRoadKm} km from main road</span>
            <span>·</span>
            <span className="capitalize">{project.roadAccess} access</span>
            <span>·</span>
            <span className="capitalize">{project.titleDeed.replace("-", " ")}</span>
          </div>

          <h1 className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-brand-navy">
            {project.name}
          </h1>
          <p className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-slate">
            {project.description}
          </p>

          {project.features.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.features.map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-semibold capitalize text-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {feat.replace("-", " ")}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Interactive Plot Picker (400 / 800 sqm) */}
        <section className="rounded-[24px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-[18px] font-semibold text-brand-navy">
                <Layers className="h-5 w-5" />
                Select a Plot to Quote
              </h2>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                Choose an available parcel below—your live quote updates immediately.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSizeFilter("all")}
                className={`rounded-full px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
                  sizeFilter === "all"
                    ? "bg-brand-navy text-white"
                    : "bg-surface-section text-ink-slate hover:bg-black/10"
                }`}
              >
                All ({project.plots.length})
              </button>
              {project.allowedPlotSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSizeFilter(size)}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
                    sizeFilter === size
                      ? "bg-brand-navy text-white"
                      : "bg-surface-section text-ink-slate hover:bg-black/10"
                  }`}
                >
                  {size.toLocaleString()} sqm
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredPlots.map((plot) => {
              const isAvailable = plot.status === "available";
              const isSelected = selectedPlotId === plot.id;

              return (
                <button
                  key={plot.id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    setSelectedPlotId(plot.id);
                    setSubmittedQuote(null);
                  }}
                  className={`text-left rounded-[16px] border p-4 transition-all ${
                    isSelected
                      ? "border-brand-navy bg-brand-navy/[0.04] ring-2 ring-brand-navy/20"
                      : isAvailable
                      ? "border-black/[0.08] bg-white hover:border-brand-navy/40 cursor-pointer"
                      : "border-black/[0.06] bg-surface-section/70 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold text-brand-navy">
                      {plot.plotCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        plot.status === "available"
                          ? "bg-emerald-50 text-emerald-700"
                          : plot.status === "reserved"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {plot.status}
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-[14px] font-semibold text-brand-navy">
                      {plot.sizeSqm.toLocaleString()} sqm
                      {plot.widthM && plot.lengthM ? (
                        <span className="font-normal text-ink-muted">
                          {" "}
                          ({plot.widthM}m × {plot.lengthM}m)
                        </span>
                      ) : null}
                    </span>
                    <span className="text-[14px] font-bold text-brand-navy">
                      {formatMoneyCompact(plot.price, project.currency)}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[12px] text-ink-muted line-clamp-1">
                    Best for: {plot.recommendedUse}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Suitable Architectural Build Budgets */}
        {project.budgetTiers.length > 0 && (
          <section className="rounded-[24px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-[18px] font-semibold text-brand-navy">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  What Can You Build on {effectiveSizeSqm.toLocaleString()} sqm?
                </h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  Optional: include a development budget concept in your quote and preview it live in the 2D/3D Studio below.
                </p>
              </div>
              {selectedTierId && (
                <button
                  type="button"
                  onClick={() => setSelectedTierId(null)}
                  className="text-[12px] font-semibold text-ink-muted underline underline-offset-2 hover:text-brand-navy cursor-pointer"
                >
                  Land only
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {compatibleTiers.map((tier) => {
                const active = activeBuildTier?.id === tier.id;
                const coveragePct = Math.round(
                  (tier.footprintSqm / effectiveSizeSqm) * 100
                );
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() =>
                      setSelectedTierId(active ? null : tier.id)
                    }
                    className={`text-left rounded-[16px] border p-4 transition-all cursor-pointer ${
                      active
                        ? "border-brand-navy bg-brand-navy text-white shadow-md"
                        : "border-black/[0.08] bg-surface-section/40 hover:border-brand-navy/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] ${
                          active
                            ? "bg-amber-400 text-brand-navy"
                            : "bg-brand-navy/8 text-brand-navy"
                        }`}
                      >
                        {tier.category} · {tier.floors}F
                      </span>
                      <span
                        className={`text-[12px] font-semibold ${
                          active ? "text-amber-300" : "text-ink-muted"
                        }`}
                      >
                        ~{coveragePct}% coverage
                      </span>
                    </div>
                    <h3 className="mt-2 text-[15px] font-semibold">
                      {tier.name}
                    </h3>
                    <p
                      className={`mt-1 text-[12.5px] leading-relaxed ${
                        active ? "text-white/80" : "text-ink-muted"
                      }`}
                    >
                      {tier.summary}
                    </p>
                    <p
                      className={`mt-2.5 text-[13.5px] font-bold ${
                        active ? "text-amber-300" : "text-brand-navy"
                      }`}
                    >
                      Est. Build: {formatMoneyCompact(tier.estimatedBuildCost, project.currency)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Interactive 2D / 3D Architectural Plot Visualizer */}
        <PlotArchitectureStudio
          plotLabel={
            selectedPlot
              ? `${selectedPlot.plotCode} · ${project.name}`
              : project.name
          }
          initialSizeSqm={effectiveSizeSqm}
          widthM={selectedPlot?.widthM}
          lengthM={selectedPlot?.lengthM}
          controlledPresetId={
            activeBuildTier &&
            ARCHITECTURE_PRESETS.some((p) => p.id === activeBuildTier.id)
              ? (activeBuildTier.id as ArchitecturePresetId)
              : null
          }
          onPresetChange={(presetId) => {
            const matchingTier = project.budgetTiers.find((t) => t.id === presetId);
            if (matchingTier) {
              setSelectedTierId(matchingTier.id);
            }
          }}
        />

        {/* Geospatial Satellite Map + Clickable Subplots + Measure + Nearby Services */}
        <section className="rounded-[24px] bg-surface-white px-6 shadow-xs ring-1 ring-black/[0.06]">
          <PlotMap
            lat={project.lat}
            lng={project.lng}
            area={project.area}
            region={project.region}
            sizeSqm={effectiveSizeSqm}
            subplots={project.plots.map((p) => ({
              id: p.id,
              plotCode: p.plotCode,
              sizeSqm: p.sizeSqm,
              widthM: p.widthM,
              lengthM: p.lengthM,
              status: p.status,
              priceLabel: formatMoneyCompact(p.price, project.currency),
            }))}
            selectedSubplotId={selectedPlotId}
            onSelectSubplot={(id) => {
              setSelectedPlotId(id);
              setSubmittedQuote(null);
            }}
          />
        </section>
      </div>

      {/* Right 5 columns: Sticky Live Quote & Buyer Request Form */}
      <aside
        id="instant-quote-card"
        className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 scroll-mt-24 pb-20 lg:pb-0"
      >
        <div className="rounded-[24px] bg-surface-white p-6 shadow-lg ring-1 ring-black/[0.08]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-navy">
              <Calculator className="h-4 w-4" />
              Instant Area Quote
            </span>
            <span className="rounded-full bg-brand-navy/8 px-3 py-1 text-[12px] font-semibold text-brand-navy">
              {selectedPlot
                ? `${selectedPlot.plotCode} · ${selectedPlot.sizeSqm} sqm`
                : `${effectiveSizeSqm} sqm`}
            </span>
          </div>

          {/* Payment Plan Toggle */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-[12px] bg-surface-section p-1">
            <button
              type="button"
              onClick={() => setPaymentPlan("cash")}
              className={`rounded-[9px] py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                paymentPlan === "cash"
                  ? "bg-brand-navy text-white shadow-xs"
                  : "text-ink-slate hover:text-brand-navy"
              }`}
            >
              Cash Purchase
            </button>
            <button
              type="button"
              onClick={() => setPaymentPlan("installment")}
              className={`rounded-[9px] py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                paymentPlan === "installment"
                  ? "bg-brand-navy text-white shadow-xs"
                  : "text-ink-slate hover:text-brand-navy"
              }`}
            >
              {project.installmentMonths} Mo Installments
            </button>
          </div>

          {/* Itemized Breakdown */}
          <dl className="mt-5 space-y-2.5 text-[13.5px]">
            <div className="flex justify-between">
              <dt className="text-ink-muted">
                Land Price ({quote.sizeSqm.toLocaleString()} sqm)
              </dt>
              <dd className="font-semibold text-brand-navy">
                {formatMoney(quote.landTotal, quote.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Survey &amp; Title Processing Fee</dt>
              <dd className="font-semibold text-brand-navy">
                {formatMoney(quote.feesTotal, quote.currency)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-black/[0.07] pt-2.5 text-[15px]">
              <dt className="font-semibold text-brand-navy">
                Total Land &amp; Title
              </dt>
              <dd className="font-bold text-brand-navy">
                {formatMoney(quote.cashLandAndFees, quote.currency)}
              </dd>
            </div>

            {paymentPlan === "installment" && (
              <div className="rounded-[14px] bg-brand-navy/[0.04] p-3.5 space-y-1.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-ink-slate">
                    Initial Deposit ({quote.depositPercent}% + Fees)
                  </span>
                  <span className="font-bold text-brand-navy">
                    {formatMoney(quote.depositAmount, quote.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-slate">
                    Monthly ({quote.installmentMonths} months)
                  </span>
                  <span className="font-bold text-emerald-700">
                    {formatMoney(quote.monthlyInstallment, quote.currency)} / mo
                  </span>
                </div>
              </div>
            )}

            {activeBuildTier && (
              <div className="rounded-[14px] border border-amber-300/60 bg-amber-50/70 p-3.5 space-y-1 text-[13px]">
                <div className="flex justify-between">
                  <span className="font-medium text-amber-950">
                    Build Concept: {activeBuildTier.name}
                  </span>
                  <span className="font-bold text-amber-950">
                    {formatMoneyCompact(quote.estimatedBuildCost, quote.currency)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-amber-300/50">
                  <span className="font-semibold text-brand-navy">
                    Combined Land + Build Budget
                  </span>
                  <span className="font-bold text-brand-navy">
                    {formatMoney(quote.grandTotal, quote.currency)}
                  </span>
                </div>
              </div>
            )}
          </dl>

          {/* Buyer Quote Request Form */}
          {submittedQuote ? (
            <div className="mt-6 rounded-[18px] border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
              <h3 className="mt-2 text-[16px] font-bold text-emerald-950">
                Quote Saved &amp; Sent to Developer!
              </h3>
              <p className="mt-1 text-[13px] text-emerald-900/80">
                Reference <span className="font-mono font-semibold">{submittedQuote.quoteId.slice(-6).toUpperCase()}</span> has been sent to{" "}
                {project.seller.companyName}.
              </p>
              <a
                href={submittedQuote.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-emerald-600 px-4 py-3 text-[14px] font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Open Quote in WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSubmittedQuote(null)}
                className="mt-2.5 text-[12.5px] font-semibold text-emerald-900 underline underline-offset-2 cursor-pointer"
              >
                Generate another quote
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitQuote} className="mt-6 space-y-3 border-t border-black/[0.08] pt-5">
              <p className="text-[13px] font-semibold text-brand-navy">
                Lock this quote &amp; book a site visit (no login required)
              </p>

              {error && (
                <div className="rounded-[10px] bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-700 border border-red-200">
                  {error}
                </div>
              )}

              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Your full name *"
                className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[13.5px] focus:border-brand-navy focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[13.5px] focus:border-brand-navy focus:bg-white focus:outline-none"
                />
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[13.5px] focus:border-brand-navy focus:bg-white focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred site-visit day or questions (optional)"
                className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3.5 py-2 text-[13.5px] focus:border-brand-navy focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-brand-navy px-5 py-3 text-[14px] font-semibold text-white hover:bg-brand-navy-hover disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Quote…
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4" />
                    Request Official Quote
                  </>
                )}
              </button>

              <a
                href={instantWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] border border-emerald-600/30 bg-emerald-50 px-5 py-2.5 text-[13.5px] font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                Chat Quote Directly on WhatsApp
              </a>
            </form>
          )}

          {/* Seller / Developer Badge */}
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/[0.07] pt-4 text-[12.5px]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-brand-navy flex items-center gap-1">
                  {project.seller.companyName}
                  {project.seller.verified && (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                </p>
                <p className="text-ink-muted">Listed by {project.seller.name}</p>
              </div>
            </div>
            <a
              href={`tel:${project.seller.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-1 rounded-full bg-surface-section px-3 py-1.5 font-semibold text-brand-navy hover:bg-black/10"
            >
              <Phone className="h-3.5 w-3.5" />
              Call
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile (<1024px) Fixed Quick-Quote & WhatsApp Bar */}
      <div
        style={{
          paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
        }}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.08] bg-surface-white/95 px-4 pt-3 shadow-[0_-8px_24px_rgba(15,30,46,0.1)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex max-w-[var(--spacing-container-max)] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
              {selectedPlot
                ? `${selectedPlot.plotCode} · ${quote.sizeSqm} m²`
                : `${quote.sizeSqm} m² Area`}
            </p>
            <p className="truncate text-[16px] font-bold text-brand-navy tabular-nums">
              {formatMoneyCompact(quote.cashLandAndFees, quote.currency)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#instant-quote-card"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-brand-navy px-4 py-2.5 text-[13.5px] font-semibold text-white"
            >
              Get Quote
            </a>
            <a
              href={instantWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] bg-emerald-600 px-3.5 py-2.5 text-[13.5px] font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
