import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | Kelly's Real Estate",
};

export default function TermsPage() {
  return (
    <main className="min-h-[60vh] bg-surface-section px-6 py-20">
      <div className="mx-auto max-w-[720px]">
        <h1 className="text-[40px] font-medium tracking-[-0.03em] text-brand-navy">Terms &amp; Conditions</h1>
        {/* TODO: legal text to be reviewed by a lawyer */}
        <p className="mt-5 text-[15px] leading-7 text-[#3E4F5F]">
          This terms and conditions page is a placeholder and must be reviewed by a qualified Tanzanian lawyer before publication.
        </p>
      </div>
    </main>
  );
}
