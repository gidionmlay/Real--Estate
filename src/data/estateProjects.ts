// SAMPLE DATA: replace with verified details

export type EstateProject = {
  id: string;
  slug: string;
  name: string;
  location: string; // e.g. "Kigamboni, Dar es Salaam"
  kmToTarmac: number;
  description: string;
  pricePerSqm: number; // TZS
  sizes: number[]; // e.g. [400, 800]
  available: number;
  image: string;
  brokerId?: string;
};

// SAMPLE DATA: replace with verified details
export const ESTATE_PROJECTS: EstateProject[] = [
  {
    id: "kigamboni-coastal-phase-1", // SAMPLE DATA: replace with verified details
    slug: "kigamboni-coastal-phase-1",
    name: "Kigamboni Coastal Phase 1",
    location: "Kigamboni, Dar es Salaam",
    kmToTarmac: 1.5,
    // SAMPLE DATA: existing copy retained; verify title status before publishing
    description:
      "Titled 400 sqm & 800 sqm coastal plots 1.5km from Kigamboni Beach Road.",
    pricePerSqm: 65_000,
    sizes: [400, 800],
    available: 3,
    image: "/images/plots/land-4.jpg",
    brokerId: "juma-khamis",
  },
  {
    id: "kiseriani-2km-project", // SAMPLE DATA: replace with verified details
    slug: "kiseriani-2km-project",
    name: "Kiseriani 2Km Project",
    location: "Kiseriani, Arusha",
    kmToTarmac: 2,
    // SAMPLE DATA: existing copy retained; verify survey status before publishing
    description:
      "Surveyed 400 sqm & 800 sqm residential and investment plots just 2km off the main tarmac road.",
    pricePerSqm: 35_000,
    sizes: [400, 800],
    available: 4,
    image: "/images/plots/land-1.jpg",
    brokerId: "amina-mwangi",
  },
];

