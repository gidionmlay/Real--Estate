import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { SellerAuthForm } from "@/components/auth/SellerAuthForm";

export const metadata: Metadata = {
  title: "Register Seller Account | Kelly's Real Estate",
  description:
    "Register as a verified land seller or developer to create estate projects and area budgets.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-brand-navy flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <SellerAuthForm mode="register" />
      </main>
    </div>
  );
}
