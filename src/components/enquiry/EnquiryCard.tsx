"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AccentText } from "@/components/enquiry/AccentText";
import { useEnquiryForm } from "@/components/enquiry/useEnquiryForm";
import { Button } from "@/components/ui/Button";
import { buildWhatsAppUrl } from "@/lib/contact";
import { MOTION_EASE_OUT } from "@/lib/motion";
import { siteConfig } from "@/lib/siteConfig";

export function EnquiryCard() {
  const form = useEnquiryForm({ variant: "home" });
  const prefersReducedMotion = useReducedMotion();
  const liveRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (form.status === "success") successRef.current?.focus();
    if (form.status === "error" && form.errors.form) liveRef.current?.focus();
  }, [form.status, form.errors.form]);

  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.contact.whatsapp,
    "Hello, I'm looking for a plot in Tanzania."
  );

  const fieldClass =
    "mt-1 block h-11 w-full border-0 border-b border-[rgba(15,30,46,0.15)] bg-transparent px-0 text-[16px] text-brand-navy outline-none placeholder:text-[#6B7785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy";

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 48, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.8, ease: MOTION_EASE_OUT }}
      className="mx-auto min-h-[520px] w-[calc(100%-32px)] max-w-[820px] rounded-[28px] border-[3px] border-white bg-surface-white p-2 shadow-[0_24px_80px_rgba(15,30,46,0.28)]"
    >
      <div className="grid min-h-[504px] grid-cols-1 overflow-hidden rounded-[22px] md:grid-cols-[34%_66%] lg:grid-cols-[38%_62%]">
        <div className="relative h-[140px] overflow-hidden rounded-[20px] md:h-auto">
          <Image
            src="/images/enquiry/panel.webp"
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 38vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/70 via-brand-navy/10 to-transparent" />
          <p className="absolute bottom-5 left-5 text-[22px] font-medium leading-[1.1] text-white md:bottom-auto md:left-6 md:top-6">
            Find
            <br />
            your <AccentText>ideal</AccentText>
            <br />
            plot
          </p>
        </div>

        <div className="flex min-h-[504px] items-center px-5 py-6 md:px-7 md:py-6">
          {form.status === "success" ? (
            <motion.div
              ref={successRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: MOTION_EASE_OUT }}
              className="flex min-h-[440px] w-full flex-col items-center justify-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
            >
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 0.75 }}
                animate={{ scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: MOTION_EASE_OUT }}
              >
                <CheckCircle2 className="h-12 w-12 text-brand-navy" strokeWidth={1.5} aria-hidden="true" />
              </motion.div>
              <p className="mt-5 max-w-[360px] text-[20px] font-medium leading-snug text-brand-navy">
                Thank you, {form.name.trim().split(" ")[0]}. A broker will contact you.
              </p>
              <button
                type="button"
                onClick={form.reset}
                className="mt-5 text-[14px] font-medium text-brand-navy underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
              >
                Send another enquiry
              </button>
            </motion.div>
          ) : (
            <form onSubmit={form.submit} noValidate className="w-full" aria-label="Plot enquiry">
              <p className="mb-5 text-[14px] leading-[1.55] text-[#3E4F5F]">
                Tell us what you are looking for, and a broker will contact you.
              </p>

              {form.errors.form && (
                <div
                  ref={liveRef}
                  tabIndex={-1}
                  role="alert"
                  aria-live="polite"
                  className="mb-4 rounded-[10px] border border-[rgba(15,30,46,0.12)] bg-surface-section px-3 py-2.5 text-[13px] text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  Something went wrong. Please try again or use WhatsApp.
                </div>
              )}

              <div className="sr-only" aria-hidden="true">
                <label htmlFor={form.fid("website")}>Website</label>
                <input
                  id={form.fid("website")}
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(event) => form.setWebsite(event.target.value)}
                />
              </div>

              {[
                "name",
                "email",
                "phone",
                "message",
              ].map((field, index) => {
                if (field === "message") {
                  return (
                    <motion.div
                      key={field}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : 0.06 * index, ease: MOTION_EASE_OUT }}
                      className="mt-3"
                    >
                      <label htmlFor={form.fid(field)} className="block text-[13px] font-medium text-brand-navy">Message</label>
                      <textarea
                        id={form.fid(field)}
                        name="message"
                        rows={3}
                        maxLength={1000}
                        readOnly={form.status === "submitting"}
                        value={form.message}
                        onBlur={() => form.validateBlur("message")}
                        onChange={(event) => { form.setMessage(event.target.value); form.clearError("message"); }}
                        placeholder="Tell us the area, plot size and budget you have in mind"
                        aria-invalid={Boolean(form.errors.message)}
                        aria-describedby={form.errors.message ? form.fid("message-error") : undefined}
                        className="mt-1 block min-h-[72px] w-full resize-none border-0 border-b border-[rgba(15,30,46,0.15)] bg-transparent px-0 py-2 text-[16px] leading-snug text-brand-navy outline-none placeholder:text-[#6B7785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                      />
                      {form.message.length > 800 && (
                        <p className="mt-1 text-right text-[11.5px] text-ink-muted">{form.message.length}/1000</p>
                      )}
                      {form.errors.message && <p id={form.fid("message-error")} role="alert" className="mt-1 text-[12px] text-red-600">{form.errors.message}</p>}
                    </motion.div>
                  );
                }

                const label = field === "email" ? "Email (optional)" : field.charAt(0).toUpperCase() + field.slice(1);
                const required = field === "name" || field === "phone";
                return (
                  <motion.div
                    key={field}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : 0.06 * index, ease: MOTION_EASE_OUT }}
                    className={index === 0 ? "" : "mt-3"}
                  >
                    <label htmlFor={form.fid(field)} className="block text-[13px] font-medium text-brand-navy">
                      {label}{required ? " *" : ""}
                    </label>
                    <input
                      id={form.fid(field)}
                      name={field}
                      type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                      inputMode={field === "phone" ? "tel" : undefined}
                      required={required}
                      readOnly={form.status === "submitting"}
                      autoComplete={field === "name" ? "name" : field === "email" ? "email" : "tel"}
                      value={field === "name" ? form.name : field === "email" ? form.email : form.phone}
                      onBlur={() => form.validateBlur(field as "name" | "email" | "phone")}
                      onChange={(event) => {
                        if (field === "name") form.setName(event.target.value);
                        if (field === "email") form.setEmail(event.target.value);
                        if (field === "phone") form.setPhone(event.target.value);
                        form.clearError(field as "name" | "email" | "phone");
                      }}
                      placeholder={field === "name" ? "Amina Mushi" : field === "email" ? "amina@example.com" : "+255 7XX XXX XXX"}
                      aria-invalid={Boolean(form.errors[field as "name" | "email" | "phone"])}
                      aria-describedby={form.errors[field as "name" | "email" | "phone"] ? form.fid(`${field}-error`) : undefined}
                      className={fieldClass}
                    />
                    {form.errors[field as "name" | "email" | "phone"] && (
                      <p id={form.fid(`${field}-error`)} role="alert" className="mt-1 text-[12px] text-red-600">
                        {form.errors[field as "name" | "email" | "phone"]}
                      </p>
                    )}
                  </motion.div>
                );
              })}

              <div className="mt-4">
                <label className="flex items-start gap-2 text-[12px] leading-[1.45] text-[#3E4F5F]">
                  <input
                    id={form.fid("consent")}
                    name="consent"
                    type="checkbox"
                    required
                    disabled={form.status === "submitting"}
                    checked={form.consent}
                    onBlur={() => form.validateBlur("consent")}
                    onChange={(event) => { form.setConsent(event.target.checked); form.clearError("consent"); }}
                    aria-invalid={Boolean(form.errors.consent)}
                    aria-describedby={form.errors.consent ? form.fid("consent-error") : undefined}
                    className="mt-0.5 size-4 shrink-0 accent-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                  />
                  <span>
                    I agree that {siteConfig.name} Real Estate may contact me about my enquiry. See our{" "}
                    <Link href="/privacy" className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy">Privacy Policy</Link>.
                  </span>
                </label>
                {form.errors.consent && <p id={form.fid("consent-error")} role="alert" className="mt-1 text-[12px] text-red-600">{form.errors.consent}</p>}
              </div>

              <motion.div whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}>
                <Button
                  type="submit"
                  variant="dark"
                  disabled={form.status === "submitting"}
                  className="mt-4 h-12 w-full text-[14.5px] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {form.status === "submitting" ? (
                    <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Sending…</span>
                  ) : "Submit"}
                </Button>
              </motion.div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto mt-3 block w-fit text-center text-[12.5px] font-medium text-brand-navy underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-navy"
              >
                Prefer WhatsApp? Chat with a broker
              </a>
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}
