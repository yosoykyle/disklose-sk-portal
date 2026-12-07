-- Seed Brgy. San Lorenzo Ruiz Penpot Data (Idempotent)

INSERT INTO "AdminUser" ("email", "name", "role", "passwordHash", "isActive", "createdAt", "updatedAt")
VALUES
  ('admin@disklose.gov.ph', 'Danielle Garcia', 'SK_CHAIRPERSON', 'f51359c1396a47afb87683a549e13b76:d2dd34e66c48a3d4faa3b8b7926119cb382b7c72657e07df71673110d95a6610e60c229d1b3e83912094e19dd454079f44f0b67013c29361b9bad4582ed37d73', true, NOW(), NOW()),
  ('sk.official@sanlorenzoruiz.gov.ph', 'Danielle Garcia', 'SK_CHAIRPERSON', 'f73d581585a95159be2aed7a5ea88a53:073aafa1c6203e263a1584947364964c5b28b7596ec5c23f3a70450d702195f1a5ed59802aafcddd5718a145d0c9b49180bcfd241c0ca7f88c920353723200e1', true, NOW(), NOW())
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "Disclosure" ("referenceCode", "titleEn", "titleFil", "summaryEn", "summaryFil", "bodyEn", "bodyFil", "category", "fiscalYear", "quarter", "fileUrl", "fileName", "fileSize", "verified", "verifiedBy", "verifiedAt", "status", "publishedAt", "createdAt", "updatedAt")
VALUES
  ('ABYIP-2026', '2026 Youth Investment Plan (ABYIP 2026)', 'Taunang Plano at Badyet ng SK (ABYIP 2026)',
   'Reviewed by CYDO, Accounting & DILG. Plain-language breakdown of the 10% SK Fund allocation across Education (35%), Sports & Youth (25%), Health (22%), and Environment (18%).',
   'Ipinapakita ng Annual Barangay Youth Investment Program (ABYIP) kung paano inilalaan at ginagastos ang 10% pondo ng SK sa Edukasyon (35%), Palakasan (25%), Kalusugan (22%), at Kalikasan (18%).',
   'Annual Barangay Youth Investment Program (ABYIP) FY 2026 — Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna.

Total 10% SK Fund Allocation: PHP 1,250,000.00

• Education (35% — PHP 437,500): Study Hub Wi-Fi upgrade and school kits
• Sports & Youth (25% — PHP 312,500): Inter-Purok Youth League and equipment
• Health (22% — PHP 275,000): Mental health talk with San Pedro CHO
• Environment (18% — PHP 225,000): Solar streetlights and clean-up drives

Reviewed by CYDO, San Pedro Accounting & DILG. Aligned with RA 10742 / RA 11768.',
   'Annual Barangay Youth Investment Program (ABYIP) FY 2026 — Brgy. San Lorenzo Ruiz, Lungsod ng San Pedro, Laguna.

Kabuuang 10% Pondo ng SK: PHP 1,250,000.00

• Edukasyon (35% — PHP 437,500): Study Hub Wi-Fi upgrade at school kits
• Palakasan (25% — PHP 312,500): Inter-Purok Youth League at kagamitan
• Kalusugan (22% — PHP 275,000): Mental health talk kasama ang CHO
• Kalikasan (18% — PHP 225,000): Solar streetlights at clean-up drive

Sinuri ng CYDO, San Pedro Accounting at DILG. Nakaayon sa RA 10742 / RA 11768.',
   'ABYIP', 2026, 'Q4', '/docs/ABYIP_2026_SanLorenzo.pdf', 'ABYIP_2026_SanLorenzo.pdf', '1.4 MB', true, 'CYDO, San Pedro Accounting & DILG', '2026-11-05T09:00:00Z', 'PUBLISHED', '2026-11-05T10:00:00Z', NOW(), NOW()),

  ('CBYDP-2024-2026', 'CBYDP 2024-2026 (3-Year Youth Plan)', 'Tatlong-Taong Plano ng Kabataan (CBYDP 2024-2026)',
   'Comprehensive Barangay Youth Development Plan (2024-2026) aligned with DILG MC 2023-068 and RA 11768.',
   'Komprehensibong Tatlong-Taong Plano sa Pagpapaunlad ng Kabataan (CBYDP 2024-2026) na nakaayon sa DILG MC 2023-068 at RA 11768.',
   'Comprehensive Barangay Youth Development Plan (CBYDP) 2024-2026 for Brgy. San Lorenzo Ruiz.

Covers nine centers of youth participation: Education, Health, Economic Empowerment, Social Inclusion, Peace-Building, Governance, Active Citizenship, Environment, and Global Mobility.',
   'Komprehensibong Plano ng Kabataan (CBYDP) 2024-2026 para sa Brgy. San Lorenzo Ruiz.

Saklaw ang siyam na sentro ng partisipasyon ng kabataan kabilang ang Edukasyon, Kalusugan, Pamamahala, at Kalikasan.',
   'CBYDP', 2026, 'Q4', '/docs/CBYDP_2024_2026_SanLorenzo.pdf', 'CBYDP_2024_2026_SanLorenzo.pdf', '2.1 MB', true, 'DILG & CYDO San Pedro', '2026-10-01T08:00:00Z', 'PUBLISHED', '2026-10-01T09:00:00Z', NOW(), NOW()),

  ('SK-RES-2026-14', 'SK Resolution No. 2026-14: Sports Equipment Fund', 'Resolusyon Blg. 2026-14: Pondo para sa Kagamitan sa Palakasan',
   'Council resolution approving sports league uniforms, balls, and court equipment for the Inter-Purok Youth Cup.',
   'Resolusyon ng Konseho ng SK na nag-aapruba ng pondo para sa uniporme at kagamitan sa Inter-Purok Youth Cup.',
   'SK Resolution No. 2026-14 — Adopted October 28, 2026.

Authorizes disbursement from the Sports & Youth allocation for basketball, volleyball, and youth athletics kits across Puroks 1-5.',
   'Resolusyon Blg. 2026-14 — Pinagtibay noong Oktubre 28, 2026.

Nagbibigay-pahintulot sa paglalabas ng pondo mula sa Sports & Youth para sa mga kagamitan sa Purok 1-5.',
   'RESOLUTION', 2026, 'Q4', '/docs/SK_Resolution_2026_14.pdf', 'SK_Resolution_2026_14.pdf', '1.2 MB', true, 'Danielle Garcia, SK Chairperson', '2026-10-28T14:00:00Z', 'PUBLISHED', '2026-10-28T16:00:00Z', NOW(), NOW()),

  ('SK-BUD-2026-Q3', 'Q3 Financial Utilization Report', 'Ulat sa Paggamit ng Pondo — Q3 2026',
   'Brgy. Accounting Review • Oct 15. Itemized Q3 disbursements showing 68% overall utilization of the PHP 1,250,000 SK Fund.',
   'Pagsusuri ng Brgy. Accounting • Okt 15. Detalyadong ulat ng Q3 na nagpapakita ng 68% paggamit ng PHP 1,250,000 Pondo ng SK.',
   'Q3 Financial Utilization Report reviewed by San Pedro City Accounting & Brgy. San Lorenzo Ruiz Treasurer.

Total Allocated: PHP 1,250,000
Total Utilized: PHP 850,000 (68%)
Status: Verified & Audited.',
   'Ulat sa Paggamit ng Pondo para sa Q3 na sinuri ng San Pedro City Accounting at Ingat-Yaman ng Brgy. San Lorenzo Ruiz.

Kabuuang Badyet: PHP 1,250,000
Nagamit: PHP 850,000 (68%)
Estado: Beripikado.',
   'BUDGET', 2026, 'Q3', '/docs/Q3_Financial_Utilization_2026.pdf', 'Q3_Financial_Utilization_2026.pdf', '840 KB', true, 'San Pedro Accounting & DILG', '2026-10-15T11:00:00Z', 'PUBLISHED', '2026-10-15T15:00:00Z', NOW(), NOW()),

  ('KK-MIN-2026-10', 'KK Assembly Minutes (Oct)', 'Katitikan ng KK Assembly (Oktubre)',
   '42 Youth Attendees • Quorum Met. Official minutes of the October Katipunan ng Kabataan General Assembly.',
   '42 Kabataang Dumalo • May Korum. Opisyal na katitikan ng Oktubre Katipunan ng Kabataan General Assembly.',
   'Katipunan ng Kabataan Assembly held October 2026 with 42 verified youth attendees (ages 15-30). Quorum met. Key votes: Study Hub weekend hours review and Q4 Youth Forum schedule.',
   'Ginanap ang Katipunan ng Kabataan Assembly noong Oktubre 2026 kasama ang 42 kabataang dumalo (edad 15-30). Napagkasunduan ang iskedyul ng Q4 Youth Forum.',
   'MEETING_MINUTES', 2026, 'Q4', '/docs/KK_Assembly_Minutes_Oct2026.docx', 'KK_Assembly_Minutes_Oct2026.docx', '410 KB', true, 'SK Secretary', '2026-10-12T10:00:00Z', 'PUBLISHED', '2026-10-12T14:00:00Z', NOW(), NOW()),

  ('SK-PROF-2026-10', 'Youth Profiling Summary', 'Buod ng Youth Profiling (Edad 15-30)',
   'Ages 15-30 Registry • Oct 04. Anonymized demographic summary of Brgy. San Lorenzo Ruiz youth under RA 10173.',
   'Rehistro ng Edad 15-30 • Okt 04. Buod ng demograpiko ng kabataan sa Brgy. San Lorenzo Ruiz alinsunod sa RA 10173.',
   'Brgy. San Lorenzo Ruiz Youth Profiling Registry summary (Ages 15-30). Personal identifiers are redacted pursuant to RA 10173 (Data Privacy Act).',
   'Buod ng Youth Profiling ng Brgy. San Lorenzo Ruiz (Edad 15-30). Nakatago ang mga personal na detalye alinsunod sa RA 10173.',
   'PROFILING', 2026, 'Q4', '/docs/Youth_Profiling_Summary_Oct2026.pdf', 'Youth_Profiling_Summary_Oct2026.pdf', '520 KB', true, 'CYDO San Pedro', '2026-10-04T09:00:00Z', 'PUBLISHED', '2026-10-04T12:00:00Z', NOW(), NOW())
ON CONFLICT ("referenceCode") DO NOTHING;

INSERT INTO "BudgetAllocation" ("fiscalYear", "category", "allocatedAmount", "utilizedAmount", "colorHex", "description", "createdAt", "updatedAt")
VALUES
  (2026, 'Education', 437500, 315000, '#FF4D94', 'Study Hub Wi-Fi upgrade, school kits, and SK scholarship renewals.', NOW(), NOW()),
  (2026, 'Sports & Youth', 312500, 215000, '#8B5CF6', 'Inter-Purok Youth League, basketball uniforms, and venue equipment.', NOW(), NOW()),
  (2026, 'Health', 275000, 175000, '#10B981', 'Mental health & wellness talks with San Pedro CHO and medical kits.', NOW(), NOW()),
  (2026, 'Environment', 225000, 145000, '#06B6D4', 'Solar streetlights (Purok 3 & 4) and Year-End Clean-Up volunteer kits.', NOW(), NOW())
ON CONFLICT ("fiscalYear", "category") DO NOTHING;

INSERT INTO "BudgetTransaction" ("allocationId", "title", "vendor", "amount", "type", "referenceNo", "transactionDate", "notes", "createdAt", "updatedAt")
SELECT a.id, v.title, v.vendor, v.amount, 'EXPENSE', v.ref, v.dt::timestamp, v.notes, NOW(), NOW()
FROM (VALUES
  ('Education', 'DV-2026-0301', 'Study Hub Fiber Internet & School Kits Batch 2', 'San Pedro Tech & School Supplies', 315000, '2026-10-12T10:00:00Z', 'Reviewed by San Pedro Accounting & DILG'),
  ('Sports & Youth', 'DV-2026-0302', 'Inter-Purok Sports Equipment & Uniforms (Res. 2026-14)', 'Laguna Sports & Athletics Supply', 215000, '2026-10-28T14:00:00Z', 'Per SK Resolution No. 2026-14'),
  ('Health', 'DV-2026-0303', 'Youth Wellness & Mental Health Caravan Kits', 'San Pedro Medical & Wellness Partners', 175000, '2026-10-05T09:30:00Z', 'Coordinated with San Pedro CHO'),
  ('Environment', 'DV-2026-0304', 'Solar Streetlights Purok 3 & 4 + Eco Clean-Up Kits', 'EcoSolar Laguna Enterprises', 145000, '2026-09-22T11:00:00Z', '100% Completed & Inspected')
) AS v(cat, ref, title, vendor, amount, dt, notes)
JOIN "BudgetAllocation" a ON a."fiscalYear" = 2026 AND a."category" = v.cat
ON CONFLICT ("referenceNo") DO NOTHING;

INSERT INTO "Project" ("title", "titleFil", "description", "category", "location", "status", "progress", "budget", "spent", "startDate", "targetEndDate", "leadOfficial", "createdAt", "updatedAt")
SELECT * FROM (VALUES
  ('Free Wi-Fi & Study Hub Upgrade', 'Pagpapabuti ng Free Wi-Fi at Study Hub', 'Brgy. Hall 2nd Floor • Education. High-speed fiber Wi-Fi, study desks, and charging stations for senior high and college students.', 'Education', 'Brgy. Hall 2nd Floor', 'ONGOING'::"ProjectStatus", 80, 180000, 144000, '2026-08-15'::timestamp, '2026-12-20'::timestamp, 'Danielle Garcia', NOW(), NOW()),
  ('Solar Streetlights (Purok 3 & 4)', 'Mga Solar Streetlight (Purok 3 at 4)', 'San Lorenzo Ruiz • Safety & Eco. Installation of energy-efficient solar streetlights along primary youth walkways in Purok 3 and 4.', 'Safety & Eco', 'Purok 3 & 4, San Lorenzo Ruiz', 'COMPLETED'::"ProjectStatus", 100, 240000, 240000, '2026-06-01'::timestamp, '2026-09-30'::timestamp, 'SK Kagawad R. Santos', NOW(), NOW()),
  ('Digital Skills & Computer Lab Refresh', 'Pag-upgrade ng Computer Lab para sa Kabataan', 'Upgrading 10 desktop workstations for resume workshops, Canva design, and beginner coding sessions.', 'Education', 'Brgy. Computer Lab', 'ONGOING'::"ProjectStatus", 70, 150000, 105000, '2026-09-10'::timestamp, '2026-12-15'::timestamp, 'SK Kagawad M. Villanueva', NOW(), NOW()),
  ('Purok 1-5 Eco-Waste & Gulayan Corners', 'Eco-Waste at Gulayan sa Purok 1-5', 'Youth-led waste segregation stations and community vertical vegetable gardens across Puroks 1 to 5.', 'Environment', 'Purok 1-5', 'ONGOING'::"ProjectStatus", 65, 90000, 58500, '2026-09-20'::timestamp, '2026-12-28'::timestamp, 'SK Kagawad A. Mendoza', NOW(), NOW()),
  ('Inter-Purok Covered Court Bleachers Rehab', 'Pagpapaayos ng Bleachers sa Covered Court', 'Repainting, safety railings, and scoreboard installation at the Barangay Covered Court.', 'Sports & Youth', 'Brgy. Covered Court', 'COMPLETED'::"ProjectStatus", 100, 120000, 118000, '2026-05-01'::timestamp, '2026-07-15'::timestamp, 'SK Kagawad J. Reyes', NOW(), NOW()),
  ('2027 Youth Health & Wellness Corner', 'Sulok para sa Kalusugan ng Kabataan', 'Dedicated consultation booth and first-aid station at the Barangay Session Hall.', 'Health', 'Session Hall Annex', 'PLANNED'::"ProjectStatus", 15, 100000, 15000, '2027-01-10'::timestamp, '2027-03-30'::timestamp, 'SK Kagawad C. Navarro', NOW(), NOW())
) AS t("title", "titleFil", "description", "category", "location", "status", "progress", "budget", "spent", "startDate", "targetEndDate", "leadOfficial", "createdAt", "updatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Project");

INSERT INTO "Program" ("title", "titleFil", "description", "category", "eventDate", "endDate", "timeLabel", "location", "organizer", "capacity", "registeredCount", "status", "isFeatured", "createdAt", "updatedAt")
SELECT * FROM (VALUES
  ('Q4 Youth Forum & Budget Consultation', 'Q4 Youth Forum at Konsultasyon sa Badyet', 'Featured Katipunan ng Kabataan Assembly. Open to Ages 15-30 for Q4 budget consultation and plain-language ABYIP review.', 'CIVIC'::"ProgramCategory", '2026-12-14T14:00:00Z'::timestamp, '2026-12-14T17:00:00Z'::timestamp, '2:00 PM', 'Brgy. Covered Court', 'SK Council • Brgy. San Lorenzo Ruiz', 250, 168, 'UPCOMING'::"ProgramStatus", true, NOW(), NOW()),
  ('Digital Skills & Resume Workshop', 'Workshop sa Digital Skills at Paggawa ng Resume', 'Free snacks & e-cert • Computer Lab. Practical workshop on resume writing, Canva basics, and online job readiness.', 'EDUCATION'::"ProgramCategory", '2026-12-18T09:00:00Z'::timestamp, '2026-12-18T12:00:00Z'::timestamp, '9:00 AM - 12:00 PM', 'Computer Lab', 'SK Education Committee', 40, 34, 'UPCOMING'::"ProgramStatus", false, NOW(), NOW()),
  ('Mental Health & Wellness Talk', 'Usapang Kalusugang Pangkaisipan', 'With San Pedro CHO • Session Hall. Interactive youth wellness talk and stress-management session.', 'HEALTH'::"ProgramCategory", '2026-12-21T13:30:00Z'::timestamp, '2026-12-21T16:30:00Z'::timestamp, '1:30 PM - 4:30 PM', 'Session Hall', 'SK Health Committee & San Pedro CHO', 100, 72, 'UPCOMING'::"ProgramStatus", false, NOW(), NOW()),
  ('Year-End Clean-Up & Eco Drive', 'Year-End Clean-Up at Eco Drive', 'Purok 1-5 • Volunteer kits ready. Community clean-up and waste sorting drive across all five puroks.', 'ENVIRONMENT'::"ProgramCategory", '2026-12-28T06:30:00Z'::timestamp, '2026-12-28T10:00:00Z'::timestamp, '6:30 AM - 10:00 AM', 'Purok 1-5', 'SK Environment Committee', 150, 95, 'UPCOMING'::"ProgramStatus", false, NOW(), NOW()),
  ('SK Scholarship Renewal Desk', 'Desk para sa Pag-renew ng SK Scholarship', 'Bring school ID & Barangay Cert. Renewal intake for Brgy. San Lorenzo Ruiz college & SHS scholars.', 'AID'::"ProgramCategory", '2027-01-08T08:00:00Z'::timestamp, '2027-01-08T16:00:00Z'::timestamp, '8:00 AM - 4:00 PM', 'Brgy. Hall 2nd Floor', 'SK Education & Aid Committee', 120, 45, 'UPCOMING'::"ProgramStatus", false, NOW(), NOW())
) AS t("title", "titleFil", "description", "category", "eventDate", "endDate", "timeLabel", "location", "organizer", "capacity", "registeredCount", "status", "isFeatured", "createdAt", "updatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Program");

INSERT INTO "YouthFeedback" ("trackingCode", "authorName", "category", "subject", "message", "status", "adminResponse", "respondedBy", "respondedAt", "isPublic", "createdAt", "updatedAt")
VALUES
  ('FB-108', 'Anonymous Youth', 'PROJECTS', 'Extend Study Hub hours on Saturdays', 'Requesting Wi-Fi & study area stay open until 8 PM for senior high & college reviewers.', 'PENDING', NULL, NULL, NULL, true, NOW(), NOW()),
  ('FB-107', 'Anonymous Youth', 'BUDGET', 'Clarify Q3 Sports League expenses', 'Can we see the itemized breakdown for basketball uniforms and venue rental?', 'PENDING', NULL, NULL, NULL, true, NOW(), NOW()),
  ('FB-106', 'Anonymous Youth', 'PROGRAMS', 'Add weekend coding & Canva workshop', 'Many out-of-school youth want a beginner design session next month.', 'PENDING', NULL, NULL, NULL, true, NOW(), NOW()),
  ('FB-104', 'Anonymous Youth', 'PROJECTS', 'Solar streetlight request near Purok 4 Alley', 'Can we check if the new solar streetlights cover the main pathway in Purok 4?', 'RESOLVED', 'Confirmed! 4 solar streetlight units were installed along Purok 4 Alley under our completed Solar Streetlights project.', 'Danielle Garcia', '2026-11-29T10:15:00Z', true, NOW(), NOW())
ON CONFLICT ("trackingCode") DO NOTHING;
