"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

export type EnquiryVariant = "home" | "plot";
export type EnquiryStatus = "idle" | "submitting" | "success" | "error";

export type EnquiryFieldErrors = {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  preferredDate?: string;
  consent?: string;
  form?: string;
};

const TZ_PHONE_REGEX = /^(?:\+255[67]\d{8}|0[67]\d{8})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeTanzaniaPhone(raw: string): string {
  const compact = raw.replace(/[^\d+]/g, "");
  if (compact.startsWith("+255")) return compact;
  if (compact.startsWith("255")) return `+${compact}`;
  if (/^0[67]\d{8}$/.test(compact)) return `+255${compact.slice(1)}`;
  return compact;
}

export function useEnquiryForm({
  variant,
  plotId,
  initialMessage = "",
}: {
  variant: EnquiryVariant;
  plotId?: string;
  initialMessage?: string;
}) {
  const uid = useId();
  const startedAtRef = useRef(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<EnquiryFieldErrors>({});
  const [status, setStatus] = useState<EnquiryStatus>("idle");

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const fid = (field: string) => `${uid}-${field}`;

  const validate = (field?: keyof EnquiryFieldErrors): EnquiryFieldErrors => {
    const next: EnquiryFieldErrors = {};

    if (!field || field === "name") {
      if (name.trim().length < 2) next.name = "Please enter your name.";
    }

    if (!field || field === "phone") {
      const normalized = normalizeTanzaniaPhone(phone);
      if (!normalized) {
        next.phone = "Please enter your phone number.";
      } else if (!TZ_PHONE_REGEX.test(normalized) && !TZ_PHONE_REGEX.test(phone.replace(/[^\d+]/g, ""))) {
        next.phone = "Use a Tanzanian number like +255 712 345 678 or 0712 345 678.";
      }
    }

    if (!field || field === "email") {
      if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
        next.email = "Please enter a valid email address.";
      }
    }

    if (!field || field === "message") {
      if (variant === "plot" && message.trim().length < 5) {
        next.message = "Please include a short message.";
      } else if (message.length > 1000) {
        next.message = "Please keep your message to 1000 characters.";
      }
    }

    if (!field || field === "consent") {
      if (variant === "home" && !consent) {
        next.consent = "Please agree before submitting.";
      }
    }

    return next;
  };

  const validateBlur = (field: keyof EnquiryFieldErrors) => {
    const next = validate(field);
    setErrors((current) => ({
      ...current,
      [field]: next[field],
    }));
  };

  const clearError = (field: keyof EnquiryFieldErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const reset = () => {
    setName("");
    setPhone("");
    setEmail("");
    setPreferredDate("");
    setMessage(initialMessage);
    setConsent(false);
    setWebsite("");
    setErrors({});
    setStatus("idle");
    startedAtRef.current = Date.now();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("error");
      const firstField = (["name", "phone", "email", "message", "consent"] as const).find(
        (field) => nextErrors[field]
      );
      if (firstField) {
        const target = document.getElementById(fid(firstField));
        target?.focus();
      }
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const elapsedMs = Date.now() - startedAtRef.current;
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plotId,
          source: variant,
          name: name.trim(),
          phone: normalizeTanzaniaPhone(phone),
          email: email.trim() || undefined,
          message: message.trim() || undefined,
          preferredDate: preferredDate || undefined,
          website,
          elapsedMs,
          consent,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        errors?: EnquiryFieldErrors;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setErrors(data.errors ?? { form: data.error ?? "Something went wrong. Please try again or use WhatsApp." });
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setErrors({ form: "Something went wrong. Please try again or use WhatsApp." });
      setStatus("error");
    }
  };

  return {
    uid,
    fid,
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    preferredDate,
    setPreferredDate,
    message,
    setMessage,
    consent,
    setConsent,
    website,
    setWebsite,
    errors,
    setErrors,
    status,
    submit,
    reset,
    validateBlur,
    clearError,
  };
}
