import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  await prisma.chatMessage.deleteMany();
  await prisma.chatThread.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.enquiry.deleteMany();
  await prisma.shortlist.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.policy.deleteMany();
  await prisma.user.deleteMany();
  await prisma.agency.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 12);

  const agencyInsurer = await prisma.agency.create({
    data: {
      name: "Sahara Shield Insurance (Demo)",
      type: "insurer",
      description: "Demo IRDAI-style private insurer for portfolio use only.",
      contactEmail: "agency@demo.com",
    },
  });

  const agencyFacilitator = await prisma.agency.create({
    data: {
      name: "Jan Seva Facilitation Desk (Demo)",
      type: "facilitator",
      description: "Helps citizens apply to central/state schemes.",
      contactEmail: "janseva@demo.com",
    },
  });

  const agencyDept = await prisma.agency.create({
    data: {
      name: "Demo Ministry of Social Welfare",
      type: "department",
      description: "Fictional department listing for government schemes.",
      contactEmail: "welfare@demo.gov.in",
    },
  });

  const agencyUser = await prisma.user.create({
    data: {
      name: "Agency Partner",
      email: "agency@demo.com",
      passwordHash,
      role: "agency",
      agencyId: agencyInsurer.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@demo.com",
      passwordHash,
      role: "admin",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Demo Citizen",
      email: "user@demo.com",
      passwordHash,
      role: "user",
      profile: {
        create: {
          age: 29,
          city: "Bengaluru",
          state: "Karnataka",
          incomeBand: "three_to_six_l",
          goals: ["health", "education"],
          preferredTypes: "both",
          budgetMax: 20000,
          priorities: ["cashless", "tax benefit"],
        },
      },
    },
  });

  const insurance = [
    {
      name: "Family Care Floater (Demo)",
      tags: ["health", "family"],
      premiumMin: 8999,
      premiumMax: 24999,
      coverageAmount: 500000,
      summary: "Demo family floater health cover for urban households.",
      benefits: "Cashless network, maternity waiting period applies, 80D tax benefit mention (demo).",
    },
    {
      name: "Young Term Protect (Demo)",
      tags: ["life"],
      premiumMin: 4999,
      premiumMax: 12000,
      coverageAmount: 5000000,
      summary: "Demo term life plan for earning members.",
      benefits: "Pure protection, optional critical illness rider (demo).",
    },
    {
      name: "City Motor Secure (Demo)",
      tags: ["motor"],
      premiumMin: 6500,
      premiumMax: 18000,
      coverageAmount: 800000,
      summary: "Demo comprehensive motor cover.",
      benefits: "Own damage + third party; zero-dep optional (demo).",
    },
    {
      name: "Senior Shield Plus (Demo)",
      tags: ["health", "senior"],
      premiumMin: 18000,
      premiumMax: 42000,
      coverageAmount: 1000000,
      minAge: 60,
      maxAge: 80,
      summary: "Demo senior citizen health plan.",
      benefits: "Domiciliary cover limited; pre-existing waiting period 36 months (demo).",
    },
    {
      name: "Startup OPD Lite (Demo)",
      tags: ["health", "opd"],
      premiumMin: 2999,
      premiumMax: 7999,
      coverageAmount: 50000,
      summary: "Demo OPD-focused plan for young professionals.",
      benefits: "Doctor consults and diagnostics sub-limits (demo).",
    },
    {
      name: "Women Wellness Cover (Demo)",
      tags: ["health", "maternity"],
      premiumMin: 12000,
      premiumMax: 28000,
      coverageAmount: 700000,
      summary: "Demo women-focused health plan.",
      benefits: "Maternity after waiting period; wellness benefits (demo).",
    },
    {
      name: "Travel Asia Guard (Demo)",
      tags: ["travel"],
      premiumMin: 800,
      premiumMax: 4500,
      coverageAmount: 2000000,
      summary: "Demo overseas travel medical cover.",
      benefits: "Medical emergency + baggage (demo).",
    },
    {
      name: "Home Protect Basic (Demo)",
      tags: ["home"],
      premiumMin: 1500,
      premiumMax: 6000,
      coverageAmount: 1500000,
      summary: "Demo home structure and contents cover.",
      benefits: "Fire, burglary basic covers (demo).",
    },
  ];

  for (const item of insurance) {
    await prisma.policy.create({
      data: {
        agencyId: agencyInsurer.id,
        type: "insurance",
        name: item.name,
        summary: item.summary,
        benefits: item.benefits,
        eligibilityText: "Demo eligibility only — not a real IRDAI product.",
        tags: item.tags,
        region: "All India",
        minAge: "minAge" in item ? (item.minAge as number) : 18,
        maxAge: "maxAge" in item ? (item.maxAge as number) : 65,
        premiumMin: item.premiumMin,
        premiumMax: item.premiumMax,
        coverageAmount: item.coverageAmount,
      },
    });
  }

  const gov = [
    {
      name: "Ayushman-style Health Cover (Demo)",
      tags: ["health", "subsidy"],
      summary: "Fictional PM-JAY-like hospitalisation cover for eligible families.",
      documentsRequired: "Ration card, Aadhaar, income certificate",
    },
    {
      name: "National Scholarship Assist (Demo)",
      tags: ["education"],
      summary: "Demo education support for eligible students.",
      documentsRequired: "Marksheet, income proof, student ID",
    },
    {
      name: "Urban Housing Subsidy Window (Demo)",
      tags: ["housing"],
      summary: "Demo interest subsidy style housing support.",
      documentsRequired: "Aadhaar, bank details, property papers",
      region: "Karnataka",
    },
    {
      name: "Farmer Input Support (Demo)",
      tags: ["farming", "subsidy"],
      summary: "Demo seasonal input assistance for cultivators.",
      documentsRequired: "Land record, bank passbook",
      region: "Maharashtra",
    },
    {
      name: "Skill Training Stipend (Demo)",
      tags: ["education", "employment"],
      summary: "Demo stipend for certified skill courses.",
      documentsRequired: "Aadhaar, course admission letter",
    },
    {
      name: "Maternity Benefit Assist (Demo)",
      tags: ["health", "maternity"],
      summary: "Demo conditional cash support around childbirth.",
      documentsRequired: "MCP card, Aadhaar, bank details",
    },
    {
      name: "Senior Pension Top-up (Demo)",
      tags: ["senior", "subsidy"],
      summary: "Demo top-up pension for eligible seniors.",
      documentsRequired: "Age proof, income certificate",
      minAge: 60,
    },
    {
      name: "Startup Seed Grant Desk (Demo)",
      tags: ["employment"],
      summary: "Demo facilitation desk for micro enterprise grants.",
      documentsRequired: "Business plan, Aadhaar, bank KYC",
      agencyId: agencyFacilitator.id,
    },
  ];

  for (const item of gov) {
    await prisma.policy.create({
      data: {
        agencyId: item.agencyId ?? agencyDept.id,
        type: "government",
        name: item.name,
        summary: item.summary,
        benefits: "Demo benefits for portfolio illustration only.",
        eligibilityText: "Fictional eligibility text — verify real schemes on official portals.",
        tags: item.tags,
        region: item.region ?? "All India",
        minAge: item.minAge ?? 18,
        maxAge: 70,
        documentsRequired: item.documentsRequired,
        officialUrl: "https://www.india.gov.in/",
      },
    });
  }

  console.log("Seeded users:", {
    user: user.email,
    agency: agencyUser.email,
    admin: "admin@demo.com",
    password: "Password123!",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
