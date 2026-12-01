export type Area = {
  slug: string;
  name: string;
  region: string;
  tags: [string, string, string];
  image: string;
};

export const areas: Area[] = [
  {
    slug: "njiro",
    name: "Njiro",
    region: "Arusha",
    tags: ["Residential", "Growing", "Near town"],
    image: "/images/areas/area-njiro.jpg",
  },
  {
    slug: "mbezi-beach",
    name: "Mbezi Beach",
    region: "Dar es Salaam",
    tags: ["Coastal", "Established", "Connected"],
    image: "/images/areas/area-mbezi-beach.jpg",
  },
  {
    slug: "kigamboni",
    name: "Kigamboni",
    region: "Dar es Salaam",
    tags: ["Waterfront", "Developing", "Quiet"],
    image: "/images/areas/area-kigamboni.jpg",
  },
  {
    slug: "nungwi",
    name: "Nungwi",
    region: "Zanzibar",
    tags: ["Beachfront", "Tourism", "Scenic"],
    image: "/images/areas/area-nungwi.jpg",
  },
  {
    slug: "bagamoyo",
    name: "Bagamoyo",
    region: "Pwani",
    tags: ["Coastal", "Historic", "Affordable"],
    image: "/images/areas/area-bagamoyo.jpg",
  },
  {
    slug: "dodoma",
    name: "Dodoma City",
    region: "Dodoma",
    tags: ["Capital", "Expanding", "Planned"],
    image: "/images/areas/area-dodoma.jpg",
  },
];

