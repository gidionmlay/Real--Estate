import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { EnquiryForm } from "@/components/plot-detail/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact & Site Visits | Kelly's Real Estate",
  description:
    "Speak with Kelly's Real Estate land advisors in Arusha and Dar es Salaam or schedule a guided plot inspection.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-surface-section">
      <Navbar />

      <section className="bg-brand-navy py-16 md:py-22 text-white">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
            Contact &amp; Advisory
          </span>
          <h1 className="mt-3.5 max-w-2xl font-serif text-[38px] sm:text-[52px] leading-[1.06] tracking-[-0.02em]">
            Schedule a site visit or speak with our land team
          </h1>
          <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-white/75">
            Whether you&apos;re selecting a 400 m² residential plot, quoting an 800 m²
            investment block, or listing an estate project, our team responds promptly.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left column: Office cards */}
          <div className="lg:col-span-6 space-y-5">
            {[
              {
                city: "Arusha Regional Office",
                address: "Njiro Complex Corridor, Plot 18, Arusha, Tanzania",
                phone: "+255 754 123 456",
                hours: "Mon – Sat · 8:30 AM – 5:30 PM",
              },
              {
                city: "Dar es Salaam & Coastal Desk",
                address: "Haile Selassie Rd, Masaki Peninsula, Dar es Salaam",
                phone: "+255 712 889 900",
                hours: "Mon – Sat · 8:30 AM – 5:30 PM",
              },
            ].map((office) => (
              <div
                key={office.city}
                className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]"
              >
                <h2 className="text-[19px] font-semibold text-brand-navy">
                  {office.city}
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-[14px] text-ink-slate">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                    <span>{office.address}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                    <a
                      href={`tel:${office.phone.replace(/\s+/g, "")}`}
                      className="font-medium text-brand-navy hover:underline"
                    >
                      {office.phone}
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                    <span>{office.hours}</span>
                  </li>
                </ul>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-brand-navy p-6 text-white">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-amber-300">
                  Fastest Response
                </p>
                <p className="mt-1 text-[16px] font-semibold">
                  Message our desk directly on WhatsApp
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-white/75">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  advisory@kellysrealestate.co.tz
                </p>
              </div>
              <a
                href="https://wa.me/255754123456?text=Hello%20Kelly's%20Real%20Estate%2C%20I'd%20like%20to%20arrange%20a%20plot%20site%20visit."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Right column: Enquiry form */}
          <div className="lg:col-span-6 rounded-[24px] bg-surface-white p-6 sm:p-8 shadow-sm ring-1 ring-black/[0.06]">
            <h2 className="text-[22px] font-semibold tracking-[-0.01em] text-brand-navy">
              Send an enquiry or site-visit request
            </h2>
            <p className="mt-1 mb-5 text-[14px] text-ink-muted">
              Tell us your preferred region, plot size (e.g., 400 m² or 800 m²), and date.
            </p>
            <EnquiryForm
              plotId="general-advisory"
              brokerName="Kelly's Advisory Team"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
