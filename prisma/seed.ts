import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const seller = await prisma.seller.upsert({
    where: { email: "seller@kellysrealestate.co.tz" },
    update: {},
    create: {
      email: "seller@kellysrealestate.co.tz",
      passwordHash,
      name: "Kelly Mushi",
      companyName: "Kelly's Land & Estate Developers",
      phone: "+255754123456",
      whatsapp: "+255754123456",
      role: "seller",
      verified: true,
    },
  });

  const kiserianiBudgetTiers = [
    {
      id: "bungalow-3bed",
      name: "Modern 3-Bed Family Bungalow",
      category: "residential",
      minSqm: 400,
      footprintSqm: 145,
      floors: 1,
      estimatedBuildCost: 95_000_000,
      summary:
        "3 bedrooms, open living/dining, 2-car driveway & green front yard (~36% coverage on 400 sqm).",
    },
    {
      id: "villa-2story",
      name: "Contemporary 2-Story Villa (G+1)",
      category: "residential",
      minSqm: 400,
      footprintSqm: 118,
      floors: 2,
      estimatedBuildCost: 165_000_000,
      summary:
        "4 bedrooms, upper terrace lounge, courtyard & private parking (~215 sqm built floor area).",
    },
    {
      id: "rentals-4unit",
      name: "4-Unit Rental Apartments (G+1)",
      category: "rental",
      minSqm: 400,
      footprintSqm: 168,
      floors: 2,
      estimatedBuildCost: 185_000_000,
      summary:
        "High-demand 1 & 2 bedroom rental apartments designed for steady monthly income.",
    },
    {
      id: "apartments-8unit",
      name: "8-Unit Apartment Block (G+2)",
      category: "rental",
      minSqm: 800,
      footprintSqm: 280,
      floors: 3,
      estimatedBuildCost: 390_000_000,
      summary:
        "Investor-grade residential block for 800 sqm plots with 8 parking bays & solar-ready roof.",
    },
  ];

  const kiserianiImages = [
    {
      url: "/images/plots/land-1.jpg",
      caption: "Main entrance & surveyed beacon line (2Km from highway)",
      lat: -3.3742,
      lng: 36.6128,
      widthM: 20,
      lengthM: 20,
      sqm: 400,
      gpsSource: "manual",
    },
    {
      url: "/images/hero.jpg",
      caption: "Elevated panoramic view across Kiseriani corridor",
      lat: -3.3745,
      lng: 36.6131,
      gpsSource: "manual",
    },
    {
      url: "/images/plots/land-6.jpg",
      caption: "Internal 9m murram estate access road & power poles",
      lat: -3.374,
      lng: 36.6124,
      gpsSource: "manual",
    },
  ];

  const kiserianiProject = await prisma.project.upsert({
    where: { slug: "kiseriani-2km-project" },
    update: {},
    create: {
      slug: "kiseriani-2km-project",
      sellerId: seller.id,
      name: "Kiseriani 2Km Project",
      tagline:
        "Surveyed 400 sqm & 800 sqm residential and investment plots just 2km off the main tarmac road.",
      description:
        "Kiseriani 2Km Project is a master-planned residential estate featuring clear corner beacons, internal 9-meter graded estate roads, water piping along the main spine, and immediate TANESCO power proximity.\n\nBuyers can choose between 400 sqm (20m × 20m) starter family/rental plots and 800 sqm (20m × 40m) executive villa or apartment plots—with transparent cash or 12-month installment quotes and ready title deed processing.",
      region: "Arusha",
      area: "Kiseriani",
      distanceToMainRoadKm: 2.0,
      roadAccess: "murram",
      titleDeed: "title-deed",
      listing: "sale",
      lat: -3.3742,
      lng: 36.6128,
      masterBoundaryJson: JSON.stringify([
        [-3.3736, 36.6122],
        [-3.3736, 36.6134],
        [-3.3748, 36.6134],
        [-3.3748, 36.6122],
      ]),
      totalAreaSqm: 3600,
      allowedPlotSizesJson: JSON.stringify([400, 800]),
      currency: "TZS",
      pricePerSqm: 35_000,
      surveyFee: 1_500_000,
      installmentMonths: 12,
      depositPercent: 30,
      budgetTiersJson: JSON.stringify(kiserianiBudgetTiers),
      featuresJson: JSON.stringify(["water", "electricity", "fenced"]),
      coverImage: "/images/plots/land-1.jpg",
      imagesJson: JSON.stringify(kiserianiImages),
      status: "published",
      plots: {
        create: [
          {
            plotCode: "KSR-01",
            sizeSqm: 400,
            widthM: 20,
            lengthM: 20,
            price: 14_000_000,
            status: "available",
            listing: "sale",
            lat: -3.3738,
            lng: 36.6124,
            recommendedUse: "Modern 3-Bed Bungalow or 4-Unit Rental Apartments",
          },
          {
            plotCode: "KSR-02",
            sizeSqm: 400,
            widthM: 20,
            lengthM: 20,
            price: 14_000_000,
            status: "available",
            listing: "sale",
            lat: -3.3738,
            lng: 36.6127,
            recommendedUse: "Contemporary 2-Story Villa (G+1)",
          },
          {
            plotCode: "KSR-03",
            sizeSqm: 400,
            widthM: 20,
            lengthM: 20,
            price: 14_500_000,
            status: "reserved",
            listing: "sale",
            lat: -3.3738,
            lng: 36.613,
            recommendedUse: "Corner Residential Home with Dual Access",
          },
          {
            plotCode: "KSR-04",
            sizeSqm: 800,
            widthM: 20,
            lengthM: 40,
            price: 28_000_000,
            status: "available",
            listing: "sale",
            lat: -3.3743,
            lng: 36.6124,
            recommendedUse: "8-Unit Apartment Block (G+2) or Luxury Villa + Pool",
          },
          {
            plotCode: "KSR-05",
            sizeSqm: 800,
            widthM: 20,
            lengthM: 40,
            price: 28_000_000,
            status: "available",
            listing: "sale",
            lat: -3.3743,
            lng: 36.6128,
            recommendedUse: "2× Semi-Detached Townhomes (400 sqm each)",
          },
          {
            plotCode: "KSR-06",
            sizeSqm: 800,
            widthM: 20,
            lengthM: 40,
            price: 29_500_000,
            status: "sold",
            listing: "sale",
            lat: -3.3743,
            lng: 36.6132,
            recommendedUse: "Executive Family Compound",
          },
        ],
      },
    },
    include: { plots: true },
  });

  await prisma.project.upsert({
    where: { slug: "kigamboni-coastal-phase-1" },
    update: {},
    create: {
      slug: "kigamboni-coastal-phase-1",
      sellerId: seller.id,
      name: "Kigamboni Coastal Phase 1",
      tagline:
        "Titled 400 sqm & 800 sqm coastal plots 1.5km from Kigamboni Beach Road.",
      description:
        "Flat, sandy-loam titled parcels in Kigamboni designed for holiday villas, Airbnb rentals, and modern coastal residences. Direct road access, nearby clinics and supermarkets, and flexible 18-month installment plans.",
      region: "Dar es Salaam",
      area: "Kigamboni",
      distanceToMainRoadKm: 1.5,
      roadAccess: "tarmac",
      titleDeed: "title-deed",
      listing: "sale",
      lat: -6.8421,
      lng: 39.3264,
      totalAreaSqm: 2800,
      allowedPlotSizesJson: JSON.stringify([400, 800]),
      currency: "TZS",
      pricePerSqm: 65_000,
      surveyFee: 2_000_000,
      installmentMonths: 18,
      depositPercent: 25,
      budgetTiersJson: JSON.stringify(kiserianiBudgetTiers),
      featuresJson: JSON.stringify(["water", "electricity", "near-beach"]),
      coverImage: "/images/plots/land-4.jpg",
      imagesJson: JSON.stringify([
        {
          url: "/images/plots/land-4.jpg",
          caption: "Kigamboni Phase 1 coastal residential blocks",
          lat: -6.8421,
          lng: 39.3264,
          gpsSource: "manual",
        },
        {
          url: "/images/plots/land-2.jpg",
          caption: "Minutes to sandy Kigamboni coastline",
          gpsSource: "none",
        },
      ]),
      status: "published",
      plots: {
        create: [
          {
            plotCode: "KGM-01",
            sizeSqm: 400,
            widthM: 20,
            lengthM: 20,
            price: 26_000_000,
            status: "available",
            listing: "sale",
            lat: -6.842,
            lng: 39.3262,
            recommendedUse: "Coastal 3-Bed Villa / Holiday Rental",
          },
          {
            plotCode: "KGM-02",
            sizeSqm: 800,
            widthM: 20,
            lengthM: 40,
            price: 52_000_000,
            status: "available",
            listing: "sale",
            lat: -6.8423,
            lng: 39.3266,
            recommendedUse: "Boutique Holiday Suites or Dual Villas",
          },
          {
            plotCode: "KGM-03",
            sizeSqm: 800,
            widthM: 20,
            lengthM: 40,
            price: 52_000_000,
            status: "available",
            listing: "sale",
            lat: -6.8425,
            lng: 39.3268,
            recommendedUse: "8-Unit Coastal Apartments (G+2)",
          },
        ],
      },
    },
  });

  const existingQuotes = await prisma.buyerQuote.count({
    where: { projectId: kiserianiProject.id },
  });

  if (existingQuotes === 0) {
    const firstPlot = kiserianiProject.plots[0];
    const fourthPlot = kiserianiProject.plots[3];

    await prisma.buyerQuote.createMany({
      data: [
        {
          projectId: kiserianiProject.id,
          plotId: firstPlot?.id ?? null,
          sellerId: seller.id,
          buyerName: "Neema Joseph",
          buyerPhone: "+255712889900",
          buyerEmail: "neema.j@example.com",
          selectedSizeSqm: 400,
          paymentPlan: "installment",
          selectedBuildTier: "Modern 3-Bed Family Bungalow",
          landTotal: 14_000_000,
          feesTotal: 1_500_000,
          estimatedBuildCost: 95_000_000,
          grandTotal: 110_500_000,
          currency: "TZS",
          notes: "Would like to visit KSR-01 this Saturday morning.",
          status: "new",
        },
        {
          projectId: kiserianiProject.id,
          plotId: fourthPlot?.id ?? null,
          sellerId: seller.id,
          buyerName: "David Kimaro",
          buyerPhone: "+255765441122",
          buyerEmail: "dkimaro@example.com",
          selectedSizeSqm: 800,
          paymentPlan: "cash",
          selectedBuildTier: "8-Unit Apartment Block (G+2)",
          landTotal: 28_000_000,
          feesTotal: 1_500_000,
          estimatedBuildCost: 390_000_000,
          grandTotal: 419_500_000,
          currency: "TZS",
          notes: "Interested in cash discount and title deed timeline for 800 sqm.",
          status: "contacted",
        },
      ],
    });
  }

  console.log("Seeded Seller, Kiseriani 2Km Project, Kigamboni Coastal Phase 1, and sample quotes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
