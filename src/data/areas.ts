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
    image: "/images/areas/njiro.jpg",
  },
  {
    slug: "mbezi-beach",
    name: "Mbezi Beach",
    region: "Dar es Salaam",
    tags: ["Coastal", "Established", "Connected"],
    image: "/images/areas/mbezi-beach.jpg",
  },
  {
    slug: "kigamboni",
    name: "Kigamboni",
    region: "Dar es Salaam",
    tags: ["Waterfront", "Developing", "Quiet"],
    image: "/images/areas/kigamboni.jpg",
  },
  {
    slug: "nungwi",
    name: "Nungwi",
    region: "Zanzibar",
    tags: ["Beachfront", "Tourism", "Scenic"],
    image: "/images/areas/nungwi.jpg",
  },
  {
    slug: "bagamoyo",
    name: "Bagamoyo",
    region: "Pwani",
    tags: ["Coastal", "Historic", "Affordable"],
    image: "/images/areas/bagamoyo.jpg",
  },
  {
    slug: "dodoma",
    name: "Dodoma City",
    region: "Dodoma",
    tags: ["Capital", "Expanding", "Planned"],
    image: "/images/areas/dodoma.jpg",
  },
];

