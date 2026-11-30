import type { Broker } from "@/types/plot";

// TODO: replace with real numbers
const PLACEHOLDER_PHONE = "+255700000001";

/**
 * Sample land brokers covering Tanzania's key zones.
 * Structured to be swapped for an API/database fetch via getBrokerById().
 */
export const BROKERS: Broker[] = [
  {
    id: "amina-mwangi",
    name: "Amina Mwangi",
    role: "Senior Land Advisor — Northern & Lake Zone",
    // TODO: replace with real numbers
    phone: PLACEHOLDER_PHONE,
    whatsapp: PLACEHOLDER_PHONE,
    photo: "/images/brokers/amina.jpg",
    languages: ["Swahili", "English"],
  },
  {
    id: "juma-khamis",
    name: "Juma Khamis",
    role: "Coastal & Zanzibar Land Specialist",
    // TODO: replace with real numbers
    phone: PLACEHOLDER_PHONE,
    whatsapp: PLACEHOLDER_PHONE,
    photo: "/images/brokers/juma.jpg",
    languages: ["Swahili", "English", "Arabic"],
  },
  {
    id: "neema-mlaki",
    name: "Neema Mlaki",
    role: "Commercial & Agricultural Plot Advisor",
    // TODO: replace with real numbers
    phone: PLACEHOLDER_PHONE,
    whatsapp: PLACEHOLDER_PHONE,
    photo: "/images/brokers/neema.jpg",
    languages: ["Swahili", "English"],
  },
];

export async function getBrokers(): Promise<Broker[]> {
  return BROKERS;
}

export async function getBrokerById(id: string): Promise<Broker | undefined> {
  return BROKERS.find((broker) => broker.id === id);
}

