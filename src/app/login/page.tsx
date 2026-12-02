import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { SellerAuthForm } from "@/components/auth/SellerAuthForm";

export const metadata: Metadata = {
  title: "Seller Sign In | Kelly's Real Estate",
  description:
    "Sign in to the Seller Dashboard to publish land projects, configure 400/800 sqm area budgets, and manage buyer quotes.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-brand-navy flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <SellerAuthForm mode="login" />
      </main>
    </div>
  );
}
