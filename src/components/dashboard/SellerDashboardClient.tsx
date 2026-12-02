"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calculator,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Home,
  Layers,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  ReceiptText,
  Trash2,
} from "lucide-react";
import type { AuthenticatedSeller } from "@/lib/auth";
import type {
  SerializedBuyerQuote,
  SerializedProject,
  SerializedProjectPlot,
} from "@/types/project";
import { formatMoney, formatMoneyCompact } from "@/lib/quoteMath";

type Props = {
  seller: AuthenticatedSeller;
  initialProjects: SerializedProject[];
  initialQuotes: SerializedBuyerQuote[];
};

const PLOT_STATUS_STYLE: Record<SerializedProjectPlot["status"], string> = {
  available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reserved: "bg-amber-50 text-amber-800 border-amber-200",
  sold: "bg-slate-100 text-slate-600 border-slate-200",
};

const QUOTE_STATUS_STYLE: Record<SerializedBuyerQuote["status"], string> = {
  new: "bg-amber-100 text-amber-900",
  contacted: "bg-sky-100 text-sky-900",
  "site-visit": "bg-indigo-100 text-indigo-900",
  closed: "bg-emerald-100 text-emerald-900",
};

export function SellerDashboardClient({
  seller,
  initialProjects,
  initialQuotes,
}: Props) {
  const router = useRouter();
  const [projects, setProjects] = useState<SerializedProject[]>(initialProjects);
  const [quotes, setQuotes] = useState<SerializedBuyerQuote[]>(initialQuotes);
  const [activeTab, setActiveTab] = useState<"projects" | "quotes">("projects");
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
    initialProjects[0]?.id ?? null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newPlotForm, setNewPlotForm] = useState<
    Record<string, { plotCode: string; sizeSqm: string; widthM: string; lengthM: string }>
  >({});

  const totalPlots = projects.reduce((sum, p) => sum + p.plots.length, 0);
  const availablePlots = projects.reduce(
    (sum, p) => sum + p.plots.filter((pl) => pl.status === "available").length,
    0
  );
  const totalSqm = projects.reduce(
    (sum, p) => sum + p.plots.reduce((s, pl) => s + pl.sizeSqm, 0),
    0
  );
  const newQuotesCount = quotes.filter((q) => q.status === "new").length;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleToggleProjectStatus(project: SerializedProject) {
    setBusyId(project.id);
    const nextStatus = project.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { ok?: boolean; project?: SerializedProject };
      if (data.ok && data.project) {
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? data.project! : p))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdatePlotStatus(
    projectId: string,
    plotId: string,
    status: SerializedProjectPlot["status"]
  ) {
    setBusyId(plotId);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plotUpdates: [{ id: plotId, status }] }),
      });
      const data = (await res.json()) as { ok?: boolean; project?: SerializedProject };
      if (data.ok && data.project) {
        setProjects((prev) =>
          prev.map((p) => (p.id === projectId ? data.project! : p))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddPlot(project: SerializedProject) {
    const draft = newPlotForm[project.id] ?? {
      plotCode: "",
      sizeSqm: "400",
      widthM: "20",
      lengthM: "20",
    };
    const sizeSqm = Math.max(100, Math.round(Number(draft.sizeSqm) || 400));
    const plotCode =
      draft.plotCode.trim() ||
      `${project.slug.slice(0, 3).toUpperCase()}-${String(project.plots.length + 1).padStart(2, "0")}`;

    setBusyId(`add-${project.id}`);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addPlot: {
            plotCode,
            sizeSqm,
            widthM: Number(draft.widthM) || null,
            lengthM: Number(draft.lengthM) || null,
          },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; project?: SerializedProject };
      if (data.ok && data.project) {
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? data.project! : p))
        );
        setNewPlotForm((prev) => ({
          ...prev,
          [project.id]: { plotCode: "", sizeSqm: "400", widthM: "20", lengthM: "20" },
        }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteProject(project: SerializedProject) {
    if (!window.confirm(`Delete "${project.name}" and all its plots?`)) return;
    setBusyId(project.id);
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== project.id));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateQuoteStatus(
    quoteId: string,
    status: SerializedBuyerQuote["status"]
  ) {
    setBusyId(quoteId);
    try {
      const res = await fetch(`/api/quotes/${quoteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setQuotes((prev) =>
          prev.map((q) => (q.id === quoteId ? { ...q, status } : q))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-surface-section text-ink-primary">
      {/* Top Dark Navy Seller Bar */}
      <header className="bg-brand-navy text-white border-b border-white/10">
        <div className="mx-auto flex w-full max-w-[var(--spacing-container-max)] flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white hover:opacity-90"
            >
              <Home className="h-5 w-5 fill-current" />
              <span className="text-[18px] font-semibold tracking-[-0.03em]">
                Kelly&apos;s Real Estate
              </span>
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-white/20" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium text-amber-300">
              <Building2 className="h-3.5 w-3.5" />
              {seller.companyName}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/20 px-3.5 py-2 text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
            >
              Public Projects
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/projects/new"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-surface-white px-4 py-2 text-[13.5px] font-semibold text-brand-navy shadow-sm hover:bg-white/90 transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/15 px-3 py-2 text-[13px] font-medium text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 py-8 md:px-10">
        {/* Welcome heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Seller Dashboard
            </p>
            <h1 className="mt-1 font-serif text-[34px] sm:text-[40px] leading-[1.08] tracking-[-0.02em] text-brand-navy">
              Welcome back, {seller.name}
            </h1>
          </div>
          <p className="text-[13.5px] text-ink-muted">
            Signed in as <span className="font-medium text-brand-navy">{seller.email}</span>
          </p>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Land Projects",
              value: String(projects.length),
              sub: `${projects.filter((p) => p.status === "published").length} published`,
              icon: Building2,
            },
            {
              label: "Available Plots",
              value: `${availablePlots} / ${totalPlots}`,
              sub: "Ready for buyer quotes",
              icon: Layers,
            },
            {
              label: "Mapped Inventory",
              value: `${totalSqm.toLocaleString()} sqm`,
              sub: "Across active projects",
              icon: MapPin,
            },
            {
              label: "Buyer Quotes",
              value: String(quotes.length),
              sub: newQuotesCount > 0 ? `${newQuotesCount} new awaiting reply` : "All caught up",
              icon: ReceiptText,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-[20px] bg-surface-white p-5 shadow-xs ring-1 ring-black/[0.05]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  {kpi.label}
                </span>
                <kpi.icon className="h-4 w-4 text-brand-navy/60" />
              </div>
              <p className="mt-2.5 text-[26px] font-semibold tracking-[-0.02em] text-brand-navy">
                {kpi.value}
              </p>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-black/[0.08] plots-scroll-area">
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`px-4 py-3 text-[14px] font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "projects"
                ? "border-brand-navy text-brand-navy"
                : "border-transparent text-ink-muted hover:text-brand-navy"
            }`}
          >
            My Land Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("quotes")}
            className={`inline-flex items-center gap-2 px-4 py-3 text-[14px] font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "quotes"
                ? "border-brand-navy text-brand-navy"
                : "border-transparent text-ink-muted hover:text-brand-navy"
            }`}
          >
            Buyer Quotes &amp; Leads ({quotes.length})
            {newQuotesCount > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-brand-navy">
                {newQuotesCount} new
              </span>
            )}
          </button>
        </div>

        {/* Projects Tab */}
        {activeTab === "projects" && (
          <div className="mt-6 space-y-5">
            {projects.length === 0 ? (
              <div className="rounded-[24px] bg-surface-white p-12 text-center ring-1 ring-black/[0.06]">
                <Building2 className="mx-auto h-10 w-10 text-ink-muted/60" />
                <h2 className="mt-3 text-[18px] font-semibold text-brand-navy">
                  No land projects yet
                </h2>
                <p className="mt-1 text-[14px] text-ink-muted">
                  Create your first project (e.g., Kiseriani 2Km Project) with 400 &amp; 800 sqm plots and area budgets.
                </p>
                <Link
                  href="/dashboard/projects/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-[12px] bg-brand-navy px-5 py-3 text-[14px] font-semibold text-white hover:bg-brand-navy-hover"
                >
                  <Plus className="h-4 w-4" />
                  Create First Project
                </Link>
              </div>
            ) : (
              projects.map((project) => {
                const isExpanded = expandedProjectId === project.id;
                const availCount = project.plots.filter(
                  (p) => p.status === "available"
                ).length;
                const reservedCount = project.plots.filter(
                  (p) => p.status === "reserved"
                ).length;
                const soldCount = project.plots.filter(
                  (p) => p.status === "sold"
                ).length;
                const draft = newPlotForm[project.id] ?? {
                  plotCode: "",
                  sizeSqm: "400",
                  widthM: "20",
                  lengthM: "20",
                };

                return (
                  <div
                    key={project.id}
                    className="overflow-hidden rounded-[22px] bg-surface-white shadow-xs ring-1 ring-black/[0.06]"
                  >
                    <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center">
                      {/* Cover thumb */}
                      <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-[16px] bg-brand-navy/10 lg:h-32 lg:w-48">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={project.coverImage}
                          alt={project.name}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.05em] ${
                            project.status === "published"
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-800/85 text-white"
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>

                      {/* Project info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-muted">
                          <span className="inline-flex items-center gap-1 font-medium text-brand-navy">
                            <MapPin className="h-3.5 w-3.5" />
                            {project.area}, {project.region}
                          </span>
                          <span>·</span>
                          <span>{project.distanceToMainRoadKm} km to main road</span>
                          <span>·</span>
                          <span>
                            GPS: {project.lat.toFixed(4)}, {project.lng.toFixed(4)}
                          </span>
                        </div>

                        <h2 className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-brand-navy">
                          {project.name}
                        </h2>
                        {project.tagline && (
                          <p className="mt-1 text-[13.5px] text-ink-slate line-clamp-2">
                            {project.tagline}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                          <span className="rounded-full bg-brand-navy/6 px-3 py-1 font-semibold text-brand-navy">
                            {formatMoney(project.pricePerSqm, project.currency)} / sqm
                          </span>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                            {availCount} Available
                          </span>
                          {reservedCount > 0 && (
                            <span className="rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800">
                              {reservedCount} Reserved
                            </span>
                          )}
                          {soldCount > 0 && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
                              {soldCount} Sold
                            </span>
                          )}
                          <span className="rounded-full bg-surface-sky/70 px-3 py-1 font-medium text-brand-navy">
                            Sizes: {project.allowedPlotSizes.map((s) => `${s} sqm`).join(", ")}
                          </span>
                          <span className="rounded-full bg-black/[0.04] px-3 py-1 font-medium text-ink-slate">
                            {project.budgetTiers.length} Build Budget Tiers
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-[10px] bg-brand-navy px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-navy-hover"
                        >
                          Buyer View &amp; Quote
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === project.id}
                            onClick={() => handleToggleProjectStatus(project)}
                            className="rounded-[10px] border border-black/12 px-3 py-1.5 text-[12.5px] font-medium text-brand-navy hover:bg-surface-section cursor-pointer"
                          >
                            {project.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProjectId(isExpanded ? null : project.id)
                            }
                            className="inline-flex items-center gap-1 rounded-[10px] border border-black/12 px-3 py-1.5 text-[12.5px] font-semibold text-brand-navy hover:bg-surface-section cursor-pointer"
                          >
                            Plots &amp; Budget
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${project.name}`}
                            disabled={busyId === project.id}
                            onClick={() => handleDeleteProject(project)}
                            className="rounded-[10px] border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expandable Plot & Budget Manager */}
                    {isExpanded && (
                      <div className="border-t border-black/[0.07] bg-surface-section/50 p-5 sm:p-6">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                          {/* Subdivided Plots List */}
                          <div className="lg:col-span-8">
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-brand-navy">
                                Subdivided Plots ({project.plots.length})
                              </h3>
                              <span className="text-[12px] text-ink-muted">
                                Click status to update live availability
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {project.plots.map((plot) => (
                                <div
                                  key={plot.id}
                                  className="flex items-center justify-between gap-3 rounded-[14px] bg-surface-white p-3.5 ring-1 ring-black/[0.06]"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-[14px] text-brand-navy">
                                        {plot.plotCode}
                                      </span>
                                      <span className="rounded-md bg-brand-navy/6 px-2 py-0.5 text-[11.5px] font-semibold text-brand-navy">
                                        {plot.sizeSqm.toLocaleString()} sqm
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-[12.5px] font-medium text-ink-slate">
                                      {formatMoney(plot.price, project.currency)}
                                      {plot.widthM && plot.lengthM
                                        ? ` · ${plot.widthM}m × ${plot.lengthM}m`
                                        : ""}
                                    </p>
                                  </div>

                                  <select
                                    aria-label={`Status for ${plot.plotCode}`}
                                    disabled={busyId === plot.id}
                                    value={plot.status}
                                    onChange={(e) =>
                                      handleUpdatePlotStatus(
                                        project.id,
                                        plot.id,
                                        e.target.value as SerializedProjectPlot["status"]
                                      )
                                    }
                                    className={`rounded-full border px-2.5 py-1 text-[11.5px] font-semibold capitalize cursor-pointer ${PLOT_STATUS_STYLE[plot.status]}`}
                                  >
                                    <option value="available">Available</option>
                                    <option value="reserved">Reserved</option>
                                    <option value="sold">Sold</option>
                                  </select>
                                </div>
                              ))}
                            </div>

                            {/* Quick Add Plot */}
                            <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap items-end gap-2.5 rounded-[14px] border border-dashed border-brand-navy/25 bg-white/70 p-3.5">
                              <div className="sm:w-28">
                                <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                                  Plot Code
                                </label>
                                <input
                                  type="text"
                                  value={draft.plotCode}
                                  onChange={(e) =>
                                    setNewPlotForm((prev) => ({
                                      ...prev,
                                      [project.id]: { ...draft, plotCode: e.target.value },
                                    }))
                                  }
                                  placeholder="e.g. KSR-07"
                                  className="w-full rounded-[8px] border border-black/12 bg-white px-2.5 py-2 text-[13px]"
                                />
                              </div>
                              <div className="sm:w-24">
                                <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                                  Area (sqm)
                                </label>
                                <input
                                  type="number"
                                  min={100}
                                  value={draft.sizeSqm}
                                  onChange={(e) =>
                                    setNewPlotForm((prev) => ({
                                      ...prev,
                                      [project.id]: { ...draft, sizeSqm: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-[8px] border border-black/12 bg-white px-2.5 py-2 text-[13px]"
                                />
                              </div>
                              <div className="sm:w-20">
                                <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                                  Width (m)
                                </label>
                                <input
                                  type="number"
                                  value={draft.widthM}
                                  onChange={(e) =>
                                    setNewPlotForm((prev) => ({
                                      ...prev,
                                      [project.id]: { ...draft, widthM: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-[8px] border border-black/12 bg-white px-2.5 py-2 text-[13px]"
                                />
                              </div>
                              <div className="sm:w-20">
                                <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                                  Length (m)
                                </label>
                                <input
                                  type="number"
                                  value={draft.lengthM}
                                  onChange={(e) =>
                                    setNewPlotForm((prev) => ({
                                      ...prev,
                                      [project.id]: { ...draft, lengthM: e.target.value },
                                    }))
                                  }
                                  className="w-full rounded-[8px] border border-black/12 bg-white px-2.5 py-2 text-[13px]"
                                />
                              </div>
                              <button
                                type="button"
                                disabled={busyId === `add-${project.id}`}
                                onClick={() => handleAddPlot(project)}
                                className="col-span-2 sm:col-span-1 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] bg-brand-navy px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-brand-navy-hover cursor-pointer"
                              >
                                {busyId === `add-${project.id}` ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" />
                                )}
                                Add Plot
                              </button>
                            </div>
                          </div>

                          {/* Area Pricing & Budget Summary */}
                          <div className="lg:col-span-4">
                            <div className="rounded-[16px] bg-surface-white p-4 ring-1 ring-black/[0.06]">
                              <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-brand-navy">
                                <Calculator className="h-4 w-4" />
                                Area Budget &amp; Quote Rules
                              </div>
                              <dl className="mt-3 space-y-2 text-[13px]">
                                <div className="flex justify-between">
                                  <dt className="text-ink-muted">Price / sqm</dt>
                                  <dd className="font-semibold text-brand-navy">
                                    {formatMoney(project.pricePerSqm, project.currency)}
                                  </dd>
                                </div>
                                <div className="flex justify-between">
                                  <dt className="text-ink-muted">Survey &amp; Title Fee</dt>
                                  <dd className="font-semibold text-brand-navy">
                                    {formatMoney(project.surveyFee, project.currency)}
                                  </dd>
                                </div>
                                <div className="flex justify-between">
                                  <dt className="text-ink-muted">Installments</dt>
                                  <dd className="font-semibold text-brand-navy">
                                    {project.depositPercent}% deposit · {project.installmentMonths} mo
                                  </dd>
                                </div>
                              </dl>

                              <div className="mt-4 border-t border-black/[0.06] pt-3">
                                <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
                                  Configured Build Concepts
                                </p>
                                <ul className="mt-2 space-y-1.5 text-[12.5px]">
                                  {project.budgetTiers.map((tier) => (
                                    <li
                                      key={tier.id}
                                      className="flex items-center justify-between gap-2"
                                    >
                                      <span className="truncate text-ink-slate">
                                        {tier.name} ({tier.minSqm}+ sqm)
                                      </span>
                                      <span className="shrink-0 font-semibold text-brand-navy">
                                        {formatMoneyCompact(
                                          tier.estimatedBuildCost,
                                          project.currency
                                        )}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Quotes Tab */}
        {activeTab === "quotes" && (
          <div className="mt-6 space-y-3.5">
            {quotes.length === 0 ? (
              <div className="rounded-[24px] bg-surface-white p-12 text-center ring-1 ring-black/[0.06]">
                <ReceiptText className="mx-auto h-10 w-10 text-ink-muted/60" />
                <h2 className="mt-3 text-[18px] font-semibold text-brand-navy">
                  No buyer quotes yet
                </h2>
                <p className="mt-1 text-[14px] text-ink-muted">
                  When buyers calculate quotes on your project pages, they appear here immediately.
                </p>
              </div>
            ) : (
              quotes.map((q) => {
                const digits = q.buyerPhone.replace(/[^\d]/g, "");
                const replyMsg = `Hello ${q.buyerName}, thank you for your quote request on ${q.projectName}${q.plotCode ? ` (${q.plotCode} · ${q.selectedSizeSqm} sqm)` : ` (${q.selectedSizeSqm} sqm)`}. We'd be glad to confirm details and arrange your site visit!`;
                const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(replyMsg)}`;

                return (
                  <div
                    key={q.id}
                    className="flex flex-col gap-4 rounded-[20px] bg-surface-white p-5 shadow-xs ring-1 ring-black/[0.06] lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[16px] font-semibold text-brand-navy">
                          {q.buyerName}
                        </span>
                        <span className="text-[13px] text-ink-muted">
                          {q.buyerPhone}
                        </span>
                        {q.buyerEmail && (
                          <span className="text-[12.5px] text-ink-muted">
                            · {q.buyerEmail}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        <Link
                          href={`/projects/${q.projectSlug}`}
                          className="font-semibold text-brand-navy underline underline-offset-2"
                        >
                          {q.projectName}
                        </Link>
                        <span className="rounded-md bg-brand-navy/6 px-2 py-0.5 text-[12px] font-semibold text-brand-navy">
                          {q.plotCode ? `${q.plotCode} · ` : ""}
                          {q.selectedSizeSqm.toLocaleString()} sqm
                        </span>
                        <span className="rounded-md bg-surface-section px-2 py-0.5 text-[12px] font-medium capitalize text-ink-slate">
                          {q.paymentPlan} plan
                        </span>
                        {q.selectedBuildTier && (
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[12px] font-medium text-amber-900">
                            Concept: {q.selectedBuildTier}
                          </span>
                        )}
                      </div>

                      {q.notes && (
                        <p className="text-[13px] text-ink-slate italic">
                          &ldquo;{q.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 lg:justify-end">
                      <div className="text-left lg:text-right">
                        <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
                          Land + Fees
                        </p>
                        <p className="text-[16px] font-bold text-brand-navy">
                          {formatMoney(q.landTotal + q.feesTotal, q.currency)}
                        </p>
                        {q.estimatedBuildCost ? (
                          <p className="text-[12px] text-ink-muted">
                            With build: {formatMoneyCompact(q.grandTotal, q.currency)}
                          </p>
                        ) : null}
                      </div>

                      <select
                        aria-label={`Lead status for ${q.buyerName}`}
                        disabled={busyId === q.id}
                        value={q.status}
                        onChange={(e) =>
                          handleUpdateQuoteStatus(
                            q.id,
                            e.target.value as SerializedBuyerQuote["status"]
                          )
                        }
                        className={`rounded-full px-3 py-1.5 text-[12px] font-semibold capitalize cursor-pointer ${QUOTE_STATUS_STYLE[q.status]}`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="site-visit">Site Visit</option>
                        <option value="closed">Closed</option>
                      </select>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-emerald-600 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
