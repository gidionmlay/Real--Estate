import Link from "next/link";

export default function ListPlotsPage() {
  return (
    <main className="min-h-screen bg-brand-navy text-hero-text flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">List Plots</h1>
      <p className="text-white/75 max-w-md">
        Placeholder route for sellers to list plots on Kelly&apos;s Real Estate.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-[var(--radius-button)] bg-surface-white px-6 py-3 text-sm font-medium text-ink-primary hover:bg-white/90"
      >
        Back to Home
      </Link>
    </main>
  );
}

