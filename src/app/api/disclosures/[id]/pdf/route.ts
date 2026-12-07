import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { prisma } from "@/lib/db";
import { jsonError, parsePositiveInt } from "@/app/api/_utils";

const CHARCOAL = rgb(0.071, 0.071, 0.082); // #121215
const HOT_PINK = rgb(1, 0.302, 0.58); // #FF4D94
const SOFT_ROSE = rgb(0.988, 0.906, 0.953); // #FCE7F3
const ALABASTER = rgb(0.957, 0.957, 0.973); // #F4F4F8
const BORDER_GRAY = rgb(0.85, 0.85, 0.89);
const WHITE = rgb(0.98, 0.98, 0.988);
const MUTED_LIGHT = rgb(0.72, 0.72, 0.77);
const INK = rgb(0.078, 0.078, 0.094); // #141418
const MUTED_INK = rgb(0.247, 0.247, 0.275); // #3F3F46

function sanitizeWinAnsi(input: string): string {
  return input
    .replace(/₱/g, "PHP ")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•/g, "*")
    .replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapLines(
  rawText: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const safe = sanitizeWinAnsi(rawText);
  const paragraphs = safe.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: rawId } = await params;
    const id = parsePositiveInt(rawId);
    if (!id) return jsonError("Invalid disclosure id", 400);

    const disclosure = await prisma.disclosure.findUnique({ where: { id } });
    if (!disclosure) return jsonError("Disclosure not found", 404);

    const sp = request.nextUrl.searchParams;
    const lang = sp.get("lang")?.toLowerCase() === "fil" ? "fil" : "en";
    const preview = sp.get("preview") === "1";

    const title = lang === "fil" ? disclosure.titleFil : disclosure.titleEn;
    const summary = lang === "fil" ? disclosure.summaryFil : disclosure.summaryEn;
    const body = lang === "fil" ? disclosure.bodyFil : disclosure.bodyEn;

    const pdfDoc = await PDFDocument.create();
    pdfDoc.setTitle(sanitizeWinAnsi(`${disclosure.referenceCode} - ${title}`));
    pdfDoc.setAuthor("Sangguniang Kabataan - Brgy. San Lorenzo Ruiz");
    pdfDoc.setSubject("diSKlose Official Public Disclosure");

    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

    const [pageWidth, pageHeight] = PageSizes.A4; // 595.28 x 841.89
    const marginX = 44;
    const contentWidth = pageWidth - marginX * 2;
    const bottomMargin = 62;

    const pages: PDFPage[] = [];
    let page = pdfDoc.addPage(PageSizes.A4);
    pages.push(page);

    // 1. Charcoal Letterhead Banner + Hot Pink Accent Bar
    const bannerHeight = 92;
    page.drawRectangle({
      x: 0,
      y: pageHeight - bannerHeight,
      width: pageWidth,
      height: bannerHeight,
      color: CHARCOAL,
    });
    page.drawRectangle({
      x: 0,
      y: pageHeight - bannerHeight - 4,
      width: pageWidth,
      height: 4,
      color: HOT_PINK,
    });

    // Scallop-inspired emblem on letterhead
    const emblemX = marginX + 14;
    const emblemY = pageHeight - 46;
    page.drawCircle({ x: emblemX, y: emblemY, size: 14, color: HOT_PINK });
    page.drawCircle({ x: emblemX, y: emblemY, size: 6, color: CHARCOAL });

    page.drawText("diSKlose - SK Transparency Portal", {
      x: marginX + 38,
      y: pageHeight - 42,
      size: 16,
      font: fontBold,
      color: WHITE,
    });
    page.drawText(
      "Sangguniang Kabataan * Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna",
      {
        x: marginX + 38,
        y: pageHeight - 59,
        size: 9,
        font: fontRegular,
        color: MUTED_LIGHT,
      },
    );

    // Language badge on top right
    const badgeLabel =
      lang === "fil" ? "OPISYAL NA ULAT * FIL" : "OFFICIAL RECORD * EN";
    const badgeWidth = fontMono.widthOfTextAtSize(badgeLabel, 7.5) + 16;
    page.drawRectangle({
      x: pageWidth - marginX - badgeWidth,
      y: pageHeight - 52,
      width: badgeWidth,
      height: 20,
      color: HOT_PINK,
    });
    page.drawText(badgeLabel, {
      x: pageWidth - marginX - badgeWidth + 8,
      y: pageHeight - 45,
      size: 7.5,
      font: fontMono,
      color: WHITE,
    });

    let cursorY = pageHeight - bannerHeight - 26;

    // 2. Metadata Card
    const metaHeight = 84;
    page.drawRectangle({
      x: marginX,
      y: cursorY - metaHeight,
      width: contentWidth,
      height: metaHeight,
      color: ALABASTER,
      borderColor: BORDER_GRAY,
      borderWidth: 1,
    });
    page.drawRectangle({
      x: marginX,
      y: cursorY - metaHeight,
      width: 4,
      height: metaHeight,
      color: HOT_PINK,
    });

    const col1X = marginX + 14;
    const col2X = marginX + contentWidth / 2 + 8;

    const drawMetaRow = (
      x: number,
      y: number,
      label: string,
      value: string,
    ) => {
      page.drawText(label.toUpperCase(), {
        x,
        y,
        size: 7,
        font: fontMono,
        color: MUTED_INK,
      });
      page.drawText(sanitizeWinAnsi(value), {
        x,
        y: y - 11,
        size: 9.5,
        font: fontBold,
        color: INK,
      });
    };

    drawMetaRow(col1X, cursorY - 16, "Reference Code", disclosure.referenceCode);
    drawMetaRow(col2X, cursorY - 16, "Category", disclosure.category);
    drawMetaRow(
      col1X,
      cursorY - 42,
      "Fiscal Period",
      `FY ${disclosure.fiscalYear} * ${disclosure.quarter}`,
    );
    drawMetaRow(
      col2X,
      cursorY - 42,
      "Verification Status",
      disclosure.verified
        ? `${disclosure.status} (VERIFIED)`
        : disclosure.status,
    );
    drawMetaRow(
      col1X,
      cursorY - 67,
      "Reviewed / Verified By",
      disclosure.verifiedBy || "SK Council",
    );
    drawMetaRow(
      col2X,
      cursorY - 67,
      "Published Date",
      formatDate(disclosure.publishedAt),
    );

    cursorY -= metaHeight + 22;

    // 3. Document Title
    const titleLines = wrapLines(title, fontBold, 16, contentWidth);
    for (const line of titleLines) {
      page.drawText(line, {
        x: marginX,
        y: cursorY,
        size: 16,
        font: fontBold,
        color: INK,
      });
      cursorY -= 21;
    }

    cursorY -= 4;

    // 4. Plain-Language Summary Callout Box
    const summaryLines = wrapLines(summary, fontRegular, 10, contentWidth - 28);
    const summaryBoxHeight = 28 + summaryLines.length * 14 + 10;
    page.drawRectangle({
      x: marginX,
      y: cursorY - summaryBoxHeight,
      width: contentWidth,
      height: summaryBoxHeight,
      color: SOFT_ROSE,
      borderColor: HOT_PINK,
      borderWidth: 0.8,
    });
    page.drawRectangle({
      x: marginX,
      y: cursorY - summaryBoxHeight,
      width: 4,
      height: summaryBoxHeight,
      color: HOT_PINK,
    });

    page.drawText(
      lang === "fil"
        ? "BUOD SA SIMPLENG SALITA"
        : "PLAIN-LANGUAGE SUMMARY",
      {
        x: marginX + 14,
        y: cursorY - 17,
        size: 8,
        font: fontMono,
        color: HOT_PINK,
      },
    );

    let sumY = cursorY - 33;
    for (const line of summaryLines) {
      page.drawText(line, {
        x: marginX + 14,
        y: sumY,
        size: 10,
        font: fontRegular,
        color: INK,
      });
      sumY -= 14;
    }

    cursorY -= summaryBoxHeight + 22;

    // 5. Full Disclosure Body (with multi-page pagination)
    page.drawText(
      lang === "fil" ? "NILALAMAN NG DOKUMENTO" : "OFFICIAL RECORD DETAILS",
      {
        x: marginX,
        y: cursorY,
        size: 8,
        font: fontMono,
        color: MUTED_INK,
      },
    );
    cursorY -= 16;

    const bodyLines = wrapLines(body, fontRegular, 10.5, contentWidth);
    for (const line of bodyLines) {
      if (cursorY < bottomMargin) {
        page = pdfDoc.addPage(PageSizes.A4);
        pages.push(page);
        // Compact continuation header
        page.drawRectangle({
          x: 0,
          y: pageHeight - 36,
          width: pageWidth,
          height: 36,
          color: CHARCOAL,
        });
        page.drawText(
          sanitizeWinAnsi(
            `diSKlose * ${disclosure.referenceCode} * ${title}`,
          ),
          {
            x: marginX,
            y: pageHeight - 22,
            size: 8.5,
            font: fontBold,
            color: WHITE,
          },
        );
        cursorY = pageHeight - 62;
      }

      if (line === "") {
        cursorY -= 8;
        continue;
      }

      page.drawText(line, {
        x: marginX,
        y: cursorY,
        size: 10.5,
        font: fontRegular,
        color: INK,
      });
      cursorY -= 15;
    }

    // 6. Official Footer on Every Page
    const totalPages = pages.length;
    pages.forEach((p, idx) => {
      p.drawLine({
        start: { x: marginX, y: 42 },
        end: { x: pageWidth - marginX, y: 42 },
        thickness: 0.75,
        color: BORDER_GRAY,
      });
      p.drawText(
        "RA 10742 * RA 11768 * DILG MC 2023-068 * RA 10173",
        {
          x: marginX,
          y: 26,
          size: 7.5,
          font: fontMono,
          color: MUTED_INK,
        },
      );
      const pageLabel = `Page ${idx + 1} of ${totalPages}`;
      const labelW = fontMono.widthOfTextAtSize(pageLabel, 7.5);
      p.drawText(pageLabel, {
        x: pageWidth - marginX - labelW,
        y: 26,
        size: 7.5,
        font: fontMono,
        color: MUTED_INK,
      });
    });

    const pdfBytes = await pdfDoc.save();
    const safeRef = disclosure.referenceCode.replace(/[^a-zA-Z0-9_-]/g, "_");
    const disposition = preview ? "inline" : "attachment";

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${safeRef}-${lang}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("GET /api/disclosures/[id]/pdf error:", err);
    return jsonError("Failed to generate disclosure PDF", 500);
  }
}
