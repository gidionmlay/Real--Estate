export const siteConfig = {
  name: "Kelly's Real Estate",
  wordmark: "kelly's",
  phone: "+255700000001",
  email: "hello@example.com",
  address: "Arusha, Tanzania",
  hours: "Mon–Fri · 8 AM–5 PM EAT",
  social: {
    x: "",
    instagram: "",
    youtube: "",
    whatsapp: true,
  },
  isSampleData: true,
  // Compatibility aliases for existing enquiry and FAQ components.
  contact: {
    phone: "+255700000001",
    whatsapp: "255700000001",
  },
} as const;

export function formatPhoneForDisplay(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("255") && digits.length === 12) {
    return `+255 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  return phone;
}
