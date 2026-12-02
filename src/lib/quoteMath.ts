import type {
  ArchitecturalBudgetTier,
  ProjectCurrency,
} from "@/types/project";

export function formatMoney(
  amount: number,
  currency: ProjectCurrency = "TZS"
): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("en-US").format(rounded);
  return `${currency} ${formatted}`;
}

export function formatMoneyCompact(
  amount: number,
  currency: ProjectCurrency = "TZS"
): string {
  if (amount >= 1_000_000_000) {
    return `${currency} ${(amount / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  }
  if (amount >= 1_000_000) {
    return `${currency} ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1_000) {
    return `${currency} ${Math.round(amount / 1_000)}K`;
  }
  return `${currency} ${Math.round(amount)}`;
}

export type QuoteBreakdown = {
  sizeSqm: number;
  landTotal: number;
  feesTotal: number;
  cashLandAndFees: number;
  depositAmount: number;
  remainingBalance: number;
  monthlyInstallment: number;
  installmentMonths: number;
  depositPercent: number;
  estimatedBuildCost: number;
  grandTotal: number;
  currency: ProjectCurrency;
};

export function calculateProjectQuote(input: {
  sizeSqm: number;
  explicitPlotPrice?: number | null;
  pricePerSqm: number;
  surveyFee: number;
  depositPercent: number;
  installmentMonths: number;
  paymentPlan: "cash" | "installment";
  buildTier?: ArchitecturalBudgetTier | null;
  currency: ProjectCurrency;
}): QuoteBreakdown {
  const landTotal =
    input.explicitPlotPrice && input.explicitPlotPrice > 0
      ? input.explicitPlotPrice
      : Math.round(input.sizeSqm * input.pricePerSqm);

  const feesTotal = Math.max(0, Math.round(input.surveyFee));
  const cashLandAndFees = landTotal + feesTotal;

  const depositPercent = Math.min(90, Math.max(10, input.depositPercent || 30));
  const installmentMonths = Math.max(1, input.installmentMonths || 12);

  const depositAmount =
    input.paymentPlan === "installment"
      ? Math.round((landTotal * depositPercent) / 100) + feesTotal
      : cashLandAndFees;

  const remainingBalance =
    input.paymentPlan === "installment"
      ? Math.max(0, cashLandAndFees - depositAmount)
      : 0;

  const monthlyInstallment =
    input.paymentPlan === "installment"
      ? Math.round(remainingBalance / installmentMonths)
      : 0;

  const estimatedBuildCost = input.buildTier
    ? Math.round(input.buildTier.estimatedBuildCost)
    : 0;

  const grandTotal = cashLandAndFees + estimatedBuildCost;

  return {
    sizeSqm: input.sizeSqm,
    landTotal,
    feesTotal,
    cashLandAndFees,
    depositAmount,
    remainingBalance,
    monthlyInstallment,
    installmentMonths,
    depositPercent,
    estimatedBuildCost,
    grandTotal,
    currency: input.currency,
  };
}

export function buildProjectQuoteWhatsAppUrl(params: {
  whatsapp: string;
  projectName: string;
  area: string;
  region: string;
  plotCode?: string | null;
  sizeSqm: number;
  paymentPlan: "cash" | "installment";
  landTotal: number;
  feesTotal: number;
  buildTierName?: string | null;
  estimatedBuildCost?: number | null;
  grandTotal: number;
  currency: ProjectCurrency;
  buyerName?: string;
}): string {
  const digits = params.whatsapp.replace(/[^\d]/g, "");
  const lines = [
    `Hello! I generated a quote on Kelly's Real Estate for *${params.projectName}* (${params.area}, ${params.region}).`,
    params.plotCode
      ? `• Plot: ${params.plotCode} (${params.sizeSqm.toLocaleString()} sqm)`
      : `• Selected Area: ${params.sizeSqm.toLocaleString()} sqm`,
    `• Payment Plan: ${params.paymentPlan === "installment" ? "Installment Plan" : "Cash"}`,
    `• Land + Survey/Title Fees: ${formatMoney(params.landTotal + params.feesTotal, params.currency)}`,
  ];
  if (params.buildTierName && params.estimatedBuildCost) {
    lines.push(
      `• Project Concept: ${params.buildTierName} (Est. Build: ${formatMoney(params.estimatedBuildCost, params.currency)})`
    );
    lines.push(
      `• Combined Land + Build Estimate: ${formatMoney(params.grandTotal, params.currency)}`
    );
  }
  if (params.buyerName) {
    lines.push(`• Name: ${params.buyerName}`);
  }
  lines.push("Could we confirm availability and arrange a site visit?");
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function slugifyProjectName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `project-${Date.now()}`;
}
