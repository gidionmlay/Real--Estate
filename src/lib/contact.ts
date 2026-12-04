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
 * Builds a prefilled WhatsApp quote URL for an estate project plot size.
 */
export function buildProjectQuoteWhatsAppUrl(
  whatsapp: string,
  params: {
    size: number;
    projectName: string;
    location: string;
    price: string;
  }
): string {
  const digits = normalizeWhatsAppNumber(whatsapp);
  const message = `Hello, I'd like a quote for the ${params.size} m² plot at "${params.projectName}" (${params.location}), ${params.price}. Is it available?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a tel: link from an E.164 phone string.
 */
export function buildTelUrl(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

