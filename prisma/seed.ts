import "dotenv/config";
import crypto from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString =
  process.env.NETLIFY_DB_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("NETLIFY_DB_URL or DATABASE_URL is not set");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding diSKlose (Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna)...");

  // Clear existing records so Penpot-aligned seed data is clean & deterministic
  await prisma.budgetTransaction.deleteMany();
  await prisma.budgetAllocation.deleteMany();
  await prisma.disclosure.deleteMany();
  await prisma.project.deleteMany();
  await prisma.program.deleteMany();
  await prisma.youthFeedback.deleteMany();

  // 1. Admin Users (Danielle Garcia + demo admin@disklose.gov.ph)
  await prisma.adminUser.upsert({
    where: { email: "admin@disklose.gov.ph" },
    update: {
      name: "Danielle Garcia",
      role: "SK_CHAIRPERSON",
      passwordHash: hashPassword("AdminSK2026!"),
      isActive: true,
    },
    create: {
      email: "admin@disklose.gov.ph",
      name: "Danielle Garcia",
      role: "SK_CHAIRPERSON",
      passwordHash: hashPassword("AdminSK2026!"),
      isActive: true,
    },
  });

  await prisma.adminUser.upsert({
    where: { email: "sk.official@sanlorenzoruiz.gov.ph" },
    update: {
      name: "Danielle Garcia",
      role: "SK_CHAIRPERSON",
      passwordHash: hashPassword("AdminSK2026!"),
      isActive: true,
    },
    create: {
      email: "sk.official@sanlorenzoruiz.gov.ph",
      name: "Danielle Garcia",
      role: "SK_CHAIRPERSON",
      passwordHash: hashPassword("AdminSK2026!"),
      isActive: true,
    },
  });

  // 2. Disclosures (Exact Penpot Screens 01, 01B, 06)
  await prisma.disclosure.createMany({
    data: [
      {
        referenceCode: "ABYIP-2026",
        titleEn: "2026 Youth Investment Plan (ABYIP 2026)",
        titleFil: "Taunang Plano at Badyet ng SK (ABYIP 2026)",
        summaryEn:
          "Reviewed by CYDO, Accounting & DILG. Plain-language breakdown of the 10% SK Fund allocation across Education (35%), Sports & Youth (25%), Health (22%), and Environment (18%).",
        summaryFil:
          "Ipinapakita ng Annual Barangay Youth Investment Program (ABYIP) kung paano inilalaan at ginagastos ang 10% pondo ng SK sa Edukasyon (35%), Palakasan (25%), Kalusugan (22%), at Kalikasan (18%).",
        bodyEn:
          "Annual Barangay Youth Investment Program (ABYIP) FY 2026 — Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna.\n\nTotal 10% SK Fund Allocation: PHP 1,250,000.00\n\n• Education (35% — PHP 437,500): Study Hub Wi-Fi upgrade and school kits\n• Sports & Youth (25% — PHP 312,500): Inter-Purok Youth League and equipment\n• Health (22% — PHP 275,000): Mental health talk with San Pedro CHO\n• Environment (18% — PHP 225,000): Solar streetlights and clean-up drives\n\nReviewed by CYDO, San Pedro Accounting & DILG. Aligned with RA 10742 / RA 11768.",
        bodyFil:
          "Annual Barangay Youth Investment Program (ABYIP) FY 2026 — Brgy. San Lorenzo Ruiz, Lungsod ng San Pedro, Laguna.\n\nKabuuang 10% Pondo ng SK: PHP 1,250,000.00\n\n• Edukasyon (35% — PHP 437,500): Study Hub Wi-Fi upgrade at school kits\n• Palakasan (25% — PHP 312,500): Inter-Purok Youth League at kagamitan\n• Kalusugan (22% — PHP 275,000): Mental health talk kasama ang CHO\n• Kalikasan (18% — PHP 225,000): Solar streetlights at clean-up drive\n\nSinuri ng CYDO, San Pedro Accounting at DILG. Nakaayon sa RA 10742 / RA 11768.",
        category: "ABYIP",
        fiscalYear: 2026,
        quarter: "Q4",
        fileUrl: "/docs/ABYIP_2026_SanLorenzo.pdf",
        fileName: "ABYIP_2026_SanLorenzo.pdf",
        fileSize: "1.4 MB",
        verified: true,
        verifiedBy: "CYDO, San Pedro Accounting & DILG",
        verifiedAt: new Date("2026-11-05T09:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-11-05T10:00:00Z"),
      },
      {
        referenceCode: "CBYDP-2024-2026",
        titleEn: "CBYDP 2024-2026 (3-Year Youth Plan)",
        titleFil: "Tatlong-Taong Plano ng Kabataan (CBYDP 2024-2026)",
        summaryEn:
          "Comprehensive Barangay Youth Development Plan (2024-2026) aligned with DILG MC 2023-068 and RA 11768.",
        summaryFil:
          "Komprehensibong Tatlong-Taong Plano sa Pagpapaunlad ng Kabataan (CBYDP 2024-2026) na nakaayon sa DILG MC 2023-068 at RA 11768.",
        bodyEn:
          "Comprehensive Barangay Youth Development Plan (CBYDP) 2024-2026 for Brgy. San Lorenzo Ruiz.\n\nCovers nine centers of youth participation: Education, Health, Economic Empowerment, Social Inclusion, Peace-Building, Governance, Active Citizenship, Environment, and Global Mobility.",
        bodyFil:
          "Komprehensibong Plano ng Kabataan (CBYDP) 2024-2026 para sa Brgy. San Lorenzo Ruiz.\n\nSaklaw ang siyam na sentro ng partisipasyon ng kabataan kabilang ang Edukasyon, Kalusugan, Pamamahala, at Kalikasan.",
        category: "CBYDP",
        fiscalYear: 2026,
        quarter: "Q4",
        fileUrl: "/docs/CBYDP_2024_2026_SanLorenzo.pdf",
        fileName: "CBYDP_2024_2026_SanLorenzo.pdf",
        fileSize: "2.1 MB",
        verified: true,
        verifiedBy: "DILG & CYDO San Pedro",
        verifiedAt: new Date("2026-10-01T08:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-10-01T09:00:00Z"),
      },
      {
        referenceCode: "SK-RES-2026-14",
        titleEn: "SK Resolution No. 2026-14: Sports Equipment Fund",
        titleFil: "Resolusyon Blg. 2026-14: Pondo para sa Kagamitan sa Palakasan",
        summaryEn:
          "Council resolution approving sports league uniforms, balls, and court equipment for the Inter-Purok Youth Cup.",
        summaryFil:
          "Resolusyon ng Konseho ng SK na nag-aapruba ng pondo para sa uniporme at kagamitan sa Inter-Purok Youth Cup.",
        bodyEn:
          "SK Resolution No. 2026-14 — Adopted October 28, 2026.\n\nAuthorizes disbursement from the Sports & Youth allocation for basketball, volleyball, and youth athletics kits across Puroks 1-5.",
        bodyFil:
          "Resolusyon Blg. 2026-14 — Pinagtibay noong Oktubre 28, 2026.\n\nNagbibigay-pahintulot sa paglalabas ng pondo mula sa Sports & Youth para sa mga kagamitan sa Purok 1-5.",
        category: "RESOLUTION",
        fiscalYear: 2026,
        quarter: "Q4",
        fileUrl: "/docs/SK_Resolution_2026_14.pdf",
        fileName: "SK_Resolution_2026_14.pdf",
        fileSize: "1.2 MB",
        verified: true,
        verifiedBy: "Danielle Garcia, SK Chairperson",
        verifiedAt: new Date("2026-10-28T14:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-10-28T16:00:00Z"),
      },
      {
        referenceCode: "SK-BUD-2026-Q3",
        titleEn: "Q3 Financial Utilization Report",
        titleFil: "Ulat sa Paggamit ng Pondo — Q3 2026",
        summaryEn:
          "Brgy. Accounting Review • Oct 15. Itemized Q3 disbursements showing 68% overall utilization of the PHP 1,250,000 SK Fund.",
        summaryFil:
          "Pagsusuri ng Brgy. Accounting • Okt 15. Detalyadong ulat ng Q3 na nagpapakita ng 68% paggamit ng PHP 1,250,000 Pondo ng SK.",
        bodyEn:
          "Q3 Financial Utilization Report reviewed by San Pedro City Accounting & Brgy. San Lorenzo Ruiz Treasurer.\n\nTotal Allocated: PHP 1,250,000\nTotal Utilized: PHP 850,000 (68%)\nStatus: Verified & Audited.",
        bodyFil:
          "Ulat sa Paggamit ng Pondo para sa Q3 na sinuri ng San Pedro City Accounting at Ingat-Yaman ng Brgy. San Lorenzo Ruiz.\n\nKabuuang Badyet: PHP 1,250,000\nNagamit: PHP 850,000 (68%)\nEstado: Beripikado.",
        category: "BUDGET",
        fiscalYear: 2026,
        quarter: "Q3",
        fileUrl: "/docs/Q3_Financial_Utilization_2026.pdf",
        fileName: "Q3_Financial_Utilization_2026.pdf",
        fileSize: "840 KB",
        verified: true,
        verifiedBy: "San Pedro Accounting & DILG",
        verifiedAt: new Date("2026-10-15T11:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-10-15T15:00:00Z"),
      },
      {
        referenceCode: "KK-MIN-2026-10",
        titleEn: "KK Assembly Minutes (Oct)",
        titleFil: "Katitikan ng KK Assembly (Oktubre)",
        summaryEn:
          "42 Youth Attendees • Quorum Met. Official minutes of the October Katipunan ng Kabataan General Assembly.",
        summaryFil:
          "42 Kabataang Dumalo • May Korum. Opisyal na katitikan ng Oktubre Katipunan ng Kabataan General Assembly.",
        bodyEn:
          "Katipunan ng Kabataan Assembly held October 2026 with 42 verified youth attendees (ages 15-30). Quorum met. Key votes: Study Hub weekend hours review and Q4 Youth Forum schedule.",
        bodyFil:
          "Ginanap ang Katipunan ng Kabataan Assembly noong Oktubre 2026 kasama ang 42 kabataang dumalo (edad 15-30). Napagkasunduan ang iskedyul ng Q4 Youth Forum.",
        category: "MEETING_MINUTES",
        fiscalYear: 2026,
        quarter: "Q4",
        fileUrl: "/docs/KK_Assembly_Minutes_Oct2026.docx",
        fileName: "KK_Assembly_Minutes_Oct2026.docx",
        fileSize: "410 KB",
        verified: true,
        verifiedBy: "SK Secretary",
        verifiedAt: new Date("2026-10-12T10:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-10-12T14:00:00Z"),
      },
      {
        referenceCode: "SK-PROF-2026-10",
        titleEn: "Youth Profiling Summary",
        titleFil: "Buod ng Youth Profiling (Edad 15-30)",
        summaryEn:
          "Ages 15-30 Registry • Oct 04. Anonymized demographic summary of Brgy. San Lorenzo Ruiz youth under RA 10173.",
        summaryFil:
          "Rehistro ng Edad 15-30 • Okt 04. Buod ng demograpiko ng kabataan sa Brgy. San Lorenzo Ruiz alinsunod sa RA 10173.",
        bodyEn:
          "Brgy. San Lorenzo Ruiz Youth Profiling Registry summary (Ages 15-30). Personal identifiers are redacted pursuant to RA 10173 (Data Privacy Act).",
        bodyFil:
          "Buod ng Youth Profiling ng Brgy. San Lorenzo Ruiz (Edad 15-30). Nakatago ang mga personal na detalye alinsunod sa RA 10173.",
        category: "PROFILING",
        fiscalYear: 2026,
        quarter: "Q4",
        fileUrl: "/docs/Youth_Profiling_Summary_Oct2026.pdf",
        fileName: "Youth_Profiling_Summary_Oct2026.pdf",
        fileSize: "520 KB",
        verified: true,
        verifiedBy: "CYDO San Pedro",
        verifiedAt: new Date("2026-10-04T09:00:00Z"),
        status: "PUBLISHED",
        publishedAt: new Date("2026-10-04T12:00:00Z"),
      },
    ],
  });

  // 3. Budget Allocations (Exact Penpot Screen 02: PHP 1,250,000 total, 68% utilized = PHP 850,000)
  const allocationsData = [
    {
      fiscalYear: 2026,
      category: "Education",
      allocatedAmount: 437500, // 35%
      utilizedAmount: 315000,
      colorHex: "#FF4D94",
      description: "Study Hub Wi-Fi upgrade, school kits, and SK scholarship renewals.",
      tx: {
        referenceNo: "DV-2026-0301",
        title: "Study Hub Fiber Internet & School Kits Batch 2",
        vendor: "San Pedro Tech & School Supplies",
        amount: 315000,
        type: "EXPENSE" as const,
        transactionDate: new Date("2026-10-12T10:00:00Z"),
        notes: "Reviewed by San Pedro Accounting & DILG",
      },
    },
    {
      fiscalYear: 2026,
      category: "Sports & Youth",
      allocatedAmount: 312500, // 25%
      utilizedAmount: 215000,
      colorHex: "#8B5CF6",
      description: "Inter-Purok Youth League, basketball uniforms, and venue equipment.",
      tx: {
        referenceNo: "DV-2026-0302",
        title: "Inter-Purok Sports Equipment & Uniforms (Res. 2026-14)",
        vendor: "Laguna Sports & Athletics Supply",
        amount: 215000,
        type: "EXPENSE" as const,
        transactionDate: new Date("2026-10-28T14:00:00Z"),
        notes: "Per SK Resolution No. 2026-14",
      },
    },
    {
      fiscalYear: 2026,
      category: "Health",
      allocatedAmount: 275000, // 22%
      utilizedAmount: 175000,
      colorHex: "#10B981",
      description: "Mental health & wellness talks with San Pedro CHO and medical kits.",
      tx: {
        referenceNo: "DV-2026-0303",
        title: "Youth Wellness & Mental Health Caravan Kits",
        vendor: "San Pedro Medical & Wellness Partners",
        amount: 175000,
        type: "EXPENSE" as const,
        transactionDate: new Date("2026-10-05T09:30:00Z"),
        notes: "Coordinated with San Pedro CHO",
      },
    },
    {
      fiscalYear: 2026,
      category: "Environment",
      allocatedAmount: 225000, // 18%
      utilizedAmount: 145000,
      colorHex: "#06B6D4",
      description: "Solar streetlights (Purok 3 & 4) and Year-End Clean-Up volunteer kits.",
      tx: {
        referenceNo: "DV-2026-0304",
        title: "Solar Streetlights Purok 3 & 4 + Eco Clean-Up Kits",
        vendor: "EcoSolar Laguna Enterprises",
        amount: 145000,
        type: "EXPENSE" as const,
        transactionDate: new Date("2026-09-22T11:00:00Z"),
        notes: "100% Completed & Inspected",
      },
    },
  ];

  for (const alloc of allocationsData) {
    const { tx, ...allocFields } = alloc;
    const savedAlloc = await prisma.budgetAllocation.create({
      data: allocFields,
    });
    await prisma.budgetTransaction.create({
      data: { ...tx, allocationId: savedAlloc.id },
    });
  }

  // 4. Projects (Exact Penpot Screen 03: Free Wi-Fi & Study Hub 80% PHP 180,000, Solar Streetlights 100% PHP 240,000, etc.)
  await prisma.project.createMany({
    data: [
      {
        title: "Free Wi-Fi & Study Hub Upgrade",
        titleFil: "Pagpapabuti ng Free Wi-Fi at Study Hub",
        description:
          "Brgy. Hall 2nd Floor • Education. High-speed fiber Wi-Fi, study desks, and charging stations for senior high and college students.",
        category: "Education",
        location: "Brgy. Hall 2nd Floor",
        status: "ONGOING",
        progress: 80,
        budget: 180000,
        spent: 144000,
        startDate: new Date("2026-08-15"),
        targetEndDate: new Date("2026-12-20"),
        leadOfficial: "Danielle Garcia",
      },
      {
        title: "Solar Streetlights (Purok 3 & 4)",
        titleFil: "Mga Solar Streetlight (Purok 3 at 4)",
        description:
          "San Lorenzo Ruiz • Safety & Eco. Installation of energy-efficient solar streetlights along primary youth walkways in Purok 3 and 4.",
        category: "Safety & Eco",
        location: "Purok 3 & 4, San Lorenzo Ruiz",
        status: "COMPLETED",
        progress: 100,
        budget: 240000,
        spent: 240000,
        startDate: new Date("2026-06-01"),
        targetEndDate: new Date("2026-09-30"),
        leadOfficial: "SK Kagawad R. Santos",
      },
      {
        title: "Digital Skills & Computer Lab Refresh",
        titleFil: "Pag-upgrade ng Computer Lab para sa Kabataan",
        description:
          "Upgrading 10 desktop workstations for resume workshops, Canva design, and beginner coding sessions.",
        category: "Education",
        location: "Brgy. Computer Lab",
        status: "ONGOING",
        progress: 70,
        budget: 150000,
        spent: 105000,
        startDate: new Date("2026-09-10"),
        targetEndDate: new Date("2026-12-15"),
        leadOfficial: "SK Kagawad M. Villanueva",
      },
      {
        title: "Purok 1-5 Eco-Waste & Gulayan Corners",
        titleFil: "Eco-Waste at Gulayan sa Purok 1-5",
        description:
          "Youth-led waste segregation stations and community vertical vegetable gardens across Puroks 1 to 5.",
        category: "Environment",
        location: "Purok 1-5",
        status: "ONGOING",
        progress: 65,
        budget: 90000,
        spent: 58500,
        startDate: new Date("2026-09-20"),
        targetEndDate: new Date("2026-12-28"),
        leadOfficial: "SK Kagawad A. Mendoza",
      },
      {
        title: "Inter-Purok Covered Court Bleachers Rehab",
        titleFil: "Pagpapaayos ng Bleachers sa Covered Court",
        description:
          "Repainting, safety railings, and scoreboard installation at the Barangay Covered Court.",
        category: "Sports & Youth",
        location: "Brgy. Covered Court",
        status: "COMPLETED",
        progress: 100,
        budget: 120000,
        spent: 118000,
        startDate: new Date("2026-05-01"),
        targetEndDate: new Date("2026-07-15"),
        leadOfficial: "SK Kagawad J. Reyes",
      },
      {
        title: "2027 Youth Health & Wellness Corner",
        titleFil: "Sulok para sa Kalusugan ng Kabataan",
        description:
          "Dedicated consultation booth and first-aid station at the Barangay Session Hall.",
        category: "Health",
        location: "Session Hall Annex",
        status: "PLANNED",
        progress: 15,
        budget: 100000,
        spent: 15000,
        startDate: new Date("2027-01-10"),
        targetEndDate: new Date("2027-03-30"),
        leadOfficial: "SK Kagawad C. Navarro",
      },
    ],
  });

  // 5. Programs & Calendar (Exact Penpot Screen 04)
  await prisma.program.createMany({
    data: [
      {
        title: "Q4 Youth Forum & Budget Consultation",
        titleFil: "Q4 Youth Forum at Konsultasyon sa Badyet",
        description:
          "Featured Katipunan ng Kabataan Assembly. Open to Ages 15-30 for Q4 budget consultation and plain-language ABYIP review.",
        category: "CIVIC",
        eventDate: new Date("2026-12-14T14:00:00Z"),
        endDate: new Date("2026-12-14T17:00:00Z"),
        timeLabel: "2:00 PM",
        location: "Brgy. Covered Court",
        organizer: "SK Council • Brgy. San Lorenzo Ruiz",
        capacity: 250,
        registeredCount: 168,
        status: "UPCOMING",
        isFeatured: true,
      },
      {
        title: "Digital Skills & Resume Workshop",
        titleFil: "Workshop sa Digital Skills at Paggawa ng Resume",
        description:
          "Free snacks & e-cert • Computer Lab. Practical workshop on resume writing, Canva basics, and online job readiness.",
        category: "EDUCATION",
        eventDate: new Date("2026-12-18T09:00:00Z"),
        endDate: new Date("2026-12-18T12:00:00Z"),
        timeLabel: "9:00 AM - 12:00 PM",
        location: "Computer Lab",
        organizer: "SK Education Committee",
        capacity: 40,
        registeredCount: 34,
        status: "UPCOMING",
        isFeatured: false,
      },
      {
        title: "Mental Health & Wellness Talk",
        titleFil: "Usapang Kalusugang Pangkaisipan",
        description:
          "With San Pedro CHO • Session Hall. Interactive youth wellness talk and stress-management session.",
        category: "HEALTH",
        eventDate: new Date("2026-12-21T13:30:00Z"),
        endDate: new Date("2026-12-21T16:30:00Z"),
        timeLabel: "1:30 PM - 4:30 PM",
        location: "Session Hall",
        organizer: "SK Health Committee & San Pedro CHO",
        capacity: 100,
        registeredCount: 72,
        status: "UPCOMING",
        isFeatured: false,
      },
      {
        title: "Year-End Clean-Up & Eco Drive",
        titleFil: "Year-End Clean-Up at Eco Drive",
        description:
          "Purok 1-5 • Volunteer kits ready. Community clean-up and waste sorting drive across all five puroks.",
        category: "ENVIRONMENT",
        eventDate: new Date("2026-12-28T06:30:00Z"),
        endDate: new Date("2026-12-28T10:00:00Z"),
        timeLabel: "6:30 AM - 10:00 AM",
        location: "Purok 1-5",
        organizer: "SK Environment Committee",
        capacity: 150,
        registeredCount: 95,
        status: "UPCOMING",
        isFeatured: false,
      },
      {
        title: "SK Scholarship Renewal Desk",
        titleFil: "Desk para sa Pag-renew ng SK Scholarship",
        description:
          "Bring school ID & Barangay Cert. Renewal intake for Brgy. San Lorenzo Ruiz college & SHS scholars.",
        category: "AID",
        eventDate: new Date("2027-01-08T08:00:00Z"),
        endDate: new Date("2027-01-08T16:00:00Z"),
        timeLabel: "8:00 AM - 4:00 PM",
        location: "Brgy. Hall 2nd Floor",
        organizer: "SK Education & Aid Committee",
        capacity: 120,
        registeredCount: 45,
        status: "UPCOMING",
        isFeatured: false,
      },
    ],
  });

  // 6. Youth Feedback (Exact Penpot Screen 06: #FB-108, #FB-107, #FB-106, #FB-104)
  await prisma.youthFeedback.createMany({
    data: [
      {
        trackingCode: "FB-108",
        authorName: "Anonymous Youth",
        category: "PROJECTS",
        subject: "Extend Study Hub hours on Saturdays",
        message:
          "Requesting Wi-Fi & study area stay open until 8 PM for senior high & college reviewers.",
        status: "PENDING",
        isPublic: true,
      },
      {
        trackingCode: "FB-107",
        authorName: "Anonymous Youth",
        category: "BUDGET",
        subject: "Clarify Q3 Sports League expenses",
        message:
          "Can we see the itemized breakdown for basketball uniforms and venue rental?",
        status: "PENDING",
        isPublic: true,
      },
      {
        trackingCode: "FB-106",
        authorName: "Anonymous Youth",
        category: "PROGRAMS",
        subject: "Add weekend coding & Canva workshop",
        message:
          "Many out-of-school youth want a beginner design session next month.",
        status: "PENDING",
        isPublic: true,
      },
      {
        trackingCode: "FB-104",
        authorName: "Anonymous Youth",
        category: "PROJECTS",
        subject: "Solar streetlight request near Purok 4 Alley",
        message:
          "Can we check if the new solar streetlights cover the main pathway in Purok 4?",
        status: "RESOLVED",
        adminResponse:
          "Confirmed! 4 solar streetlight units were installed along Purok 4 Alley under our completed Solar Streetlights project.",
        respondedBy: "Danielle Garcia",
        respondedAt: new Date("2026-11-29T10:15:00Z"),
        isPublic: true,
      },
    ],
  });

  console.log("Seed completed successfully with Brgy. San Lorenzo Ruiz Penpot data!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
