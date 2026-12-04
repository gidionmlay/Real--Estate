import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Kelly's Real Estate",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-[60vh] bg-surface-section px-6 py-20">
      <div className="mx-auto max-w-[720px]">
        {/* TODO: legal text to be reviewed by a lawyer */}
        <h1 className="text-[40px] font-medium tracking-[-0.03em] text-brand-navy">Privacy Policy</h1>
        <p className="mt-5 text-[15px] leading-7 text-[#3E4F5F]">
          This privacy policy is a placeholder and is awaiting legal review by a qualified Tanzanian lawyer before publication.
        </p>
      </div>
    </main>
  );
}
