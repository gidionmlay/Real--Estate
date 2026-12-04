import type { Metadata } from "next";
import { Suspense } from "react";
import { Instrument_Serif, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { AgenticAdvisorWidget } from "@/components/ai/AgenticAdvisorWidget";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  // Used to resolve absolute OpenGraph image URLs. Set NEXT_PUBLIC_SITE_URL in production.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Kelly's Real Estate — Find the Right Plot Across Tanzania",
  description:
    "Discover verified residential, coastal, and investment plots across Tanzania with Kelly's Real Estate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans flex flex-col">
        <div className="flex-1">{children}</div>
        <Suspense fallback={null}>
          <Footer />
          <AgenticAdvisorWidget />
        </Suspense>
      </body>
    </html>
  );
}
