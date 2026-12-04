"use client";

import { useId, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PLOT_DETAIL_MOTION } from "@/lib/motion";

type EnquiryFormProps = {
  plotId: string;
  brokerName: string;
};

type FieldErrors = {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  preferredDate?: string;
  form?: string;
};

const TZ_PHONE_REGEX = /^(\+255[67]\d{8}|0[67]\d{8})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, "");
}

function validateFields(values: {
  name: string;
  phone: string;
  email: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your name.";
  }

  const normalizedPhone = normalizePhone(values.phone);
  if (!normalizedPhone) {
    errors.phone = "Please enter your phone number.";
  } else if (!TZ_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone =
      "Use a Tanzanian number like +255 712 345 678 or 0712 345 678.";
  }

  if (values.email.trim() && !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.message.trim().length < 5) {
    errors.message = "Please include a short message.";
  }

  return errors;
}

export function EnquiryForm({ plotId, brokerName }: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("I would like to visit this plot.");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const prefersReduced = useReducedMotion();
  // Unique ids: the form renders twice (sticky desktop card + mobile section)
  const uid = useId();
  const fid = (field: string) => `${uid}-${field}`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateFields({ name, phone, email, message });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plotId,
          source: "plot",
          elapsedMs: 10_000,
          consent: true,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          message: message.trim(),
          preferredDate: preferredDate || undefined,
          website, // honeypot
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        errors?: FieldErrors;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setErrors(
          data.errors ?? {
            form:
              data.error ??
              "Could not send your enquiry right now. Please try calling or WhatsApp.",
          }
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrors({
        form: "Network error while sending your enquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        role="status"
        aria-live="polite"
        initial={
          prefersReduced
            ? false
            : {
                opacity: 0,
                scale: PLOT_DETAIL_MOTION.contactSuccess.initialScale,
              }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: PLOT_DETAIL_MOTION.contactSuccess.duration,
          ease: PLOT_DETAIL_MOTION.contactSuccess.ease,
        }}
        className="rounded-[16px] border border-emerald-200 bg-emerald-50/80 p-5 text-center"
      >
        <CheckCircle2
          className="mx-auto h-9 w-9 text-emerald-600"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p className="mt-3 text-[15px] font-semibold text-brand-navy">
          Thanks. {brokerName} will contact you shortly.
        </p>
        <p className="mt-1 text-[13px] text-ink-slate">
          Your site visit request has been received.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
      <input type="hidden" name="plotId" value={plotId} />

      {/* Honeypot field — hidden from humans & assistive tech */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={fid("website")}>Website</label>
        <input
          id={fid("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor={fid("name")}
          className="block text-[12.5px] font-medium text-brand-navy"
        >
          Name <span className="text-red-600">*</span>
        </label>
        <input
          id={fid("name")}
          name="name"
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="Your full name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? fid("name-error") : undefined}
          className="mt-1.5 block w-full rounded-[10px] border border-black/[0.12] bg-surface-white px-3.5 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:outline-none"
        />
        {errors.name && (
          <p id={fid("name-error")} className="mt-1 text-[12px] text-red-600">
            {errors.name}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor={fid("phone")}
          className="block text-[12.5px] font-medium text-brand-navy"
        >
          Phone <span className="text-red-600">*</span>
        </label>
        <input
          id={fid("phone")}
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errors.phone)
              setErrors((prev) => ({ ...prev, phone: undefined }));
          }}
          placeholder="+255 7XX XXX XXX or 07XX XXX XXX"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? fid("phone-error") : undefined}
          className="mt-1.5 block w-full rounded-[10px] border border-black/[0.12] bg-surface-white px-3.5 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:outline-none"
        />
        {errors.phone && (
          <p id={fid("phone-error")} className="mt-1 text-[12px] text-red-600">
            {errors.phone}
          </p>
        )}
      </div>

      {/* Email (optional) */}
      <div>
        <label
          htmlFor={fid("email")}
          className="block text-[12.5px] font-medium text-brand-navy"
        >
          Email <span className="text-ink-muted font-normal">(optional)</span>
        </label>
        <input
          id={fid("email")}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? fid("email-error") : undefined}
          className="mt-1.5 block w-full rounded-[10px] border border-black/[0.12] bg-surface-white px-3.5 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:outline-none"
        />
        {errors.email && (
          <p id={fid("email-error")} className="mt-1 text-[12px] text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      {/* Preferred visit date (optional) */}
      <div>
        <label
          htmlFor={fid("date")}
          className="block text-[12.5px] font-medium text-brand-navy"
        >
          Preferred visit date{" "}
          <span className="text-ink-muted font-normal">(optional)</span>
        </label>
        <input
          id={fid("date")}
          name="preferredDate"
          type="date"
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          className="mt-1.5 block w-full rounded-[10px] border border-black/[0.12] bg-surface-white px-3.5 py-2.5 text-[14px] text-ink-primary focus:border-brand-navy focus:outline-none"
        />
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor={fid("message")}
          className="block text-[12.5px] font-medium text-brand-navy"
        >
          Message
        </label>
        <textarea
          id={fid("message")}
          name="message"
          rows={3}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message)
              setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? fid("message-error") : undefined
          }
          className="mt-1.5 block w-full resize-none rounded-[10px] border border-black/[0.12] bg-surface-white px-3.5 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-brand-navy focus:outline-none"
        />
        {errors.message && (
          <p
            id={fid("message-error")}
            className="mt-1 text-[12px] text-red-600"
          >
            {errors.message}
          </p>
        )}
      </div>

      {errors.form && (
        <p role="alert" className="text-[12.5px] text-red-600">
          {errors.form}
        </p>
      )}

      <Button
        type="submit"
        variant="dark"
        disabled={submitting}
        className="w-full min-h-[44px] py-3 text-[14.5px] disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending…</span>
          </span>
        ) : (
          "Request site visit"
        )}
      </Button>
    </form>
  );
}

