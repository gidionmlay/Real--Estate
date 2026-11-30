import type { Broker, Plot } from "@/types/plot";
import { formatPriceDetail } from "@/lib/format";

/**
 * Strips non-digit characters (including leading "+") for wa.me links.
 */
function normalizeWhatsAppNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

/**
 * Builds a prefilled WhatsApp enquiry URL for a broker and plot.
 */
export function buildWhatsAppUrl(broker: Broker, plot: Plot): string {
  const digits = normalizeWhatsAppNumber(broker.whatsapp);
  const price = formatPriceDetail(plot.price, plot.listing);
  const message = `Hello, I'm interested in "${plot.title}" (${plot.area}, ${plot.region}) listed at ${price} on Ardhi. Is it still available?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a tel: link from an E.164 phone string.
 */
export function buildTelUrl(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

