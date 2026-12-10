import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type {
  DisclosureCategory,
  DisclosureDTO,
  DisclosureStatus,
} from "@/lib/types";
import { jsonError, requireAdmin } from "@/app/api/_utils";
import { getCurrentFiscalYear } from "@/lib/fiscal-year";

function serializeDisclosure(row: {
  id: number;
  referenceCode: string;
  titleEn: string;
  titleFil: string;
  summaryEn: string;
  summaryFil: string;
  bodyEn: string;
  bodyFil: string;
  category: string;
  fiscalYear: number;
  quarter: string;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: string | null;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: Date | null;
  isFeatured: boolean;
  status: string;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}): DisclosureDTO {
  return {
    ...row,
    category: row.category as DisclosureCategory,
    status: row.status as DisclosureStatus,
    verifiedAt: row.verifiedAt?.toISOString() ?? null,
    publishedAt: row.publishedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const search = sp.get("search")?.trim() || "";
    const category = sp.get("category")?.trim() || "";
    const quarter = sp.get("quarter")?.trim() || "";
    const fiscalYearRaw = sp.get("fiscalYear");
    const statusParam = sp.get("status")?.trim() || "PUBLISHED";

    const where: Prisma.DisclosureWhereInput = {};

    if (statusParam !== "ALL") {
      where.status = statusParam as DisclosureStatus;
    }
    if (category && category !== "ALL") {
      where.category = category as DisclosureCategory;
    }
    if (quarter && quarter !== "ALL") {
      where.quarter = quarter;
    }
    if (fiscalYearRaw) {
      const fy = Number(fiscalYearRaw);
      if (Number.isInteger(fy)) where.fiscalYear = fy;
    }
    if (search) {
      where.OR = [
        { referenceCode: { contains: search } },
        { titleEn: { contains: search } },
        { titleFil: { contains: search } },
        { summaryEn: { contains: search } },
        { summaryFil: { contains: search } },
      ];
    }

    const rows = await prisma.disclosure.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { id: "desc" }],
    });

    const items = rows.map(serializeDisclosure);
    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error("GET /api/disclosures error:", err);
    return jsonError("Failed to fetch disclosures", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<DisclosureDTO>;
    if (!body.titleEn?.trim() || !body.summaryEn?.trim() || !body.category) {
      return jsonError(
        "titleEn, summaryEn, and category are required",
        400,
      );
    }

    const referenceCode =
      body.referenceCode?.trim() ||
      `SK-${body.category.slice(0, 3)}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const isFeatured = Boolean(body.isFeatured);
    if (isFeatured) {
      await prisma.disclosure.updateMany({
        where: { isFeatured: true },
        data: { isFeatured: false },
      });
    }

    const created = await prisma.disclosure.create({
      data: {
        referenceCode,
        titleEn: body.titleEn.trim(),
        titleFil: body.titleFil?.trim() || body.titleEn.trim(),
        summaryEn: body.summaryEn.trim(),
        summaryFil: body.summaryFil?.trim() || body.summaryEn.trim(),
        bodyEn: body.bodyEn?.trim() || body.summaryEn.trim(),
        bodyFil: body.bodyFil?.trim() || body.summaryFil?.trim() || body.summaryEn.trim(),
        category: body.category,
        fiscalYear: body.fiscalYear ?? getCurrentFiscalYear(),
        quarter: body.quarter?.trim() || "Q4",
        fileUrl: body.fileUrl ?? null,
        fileName: body.fileName ?? null,
        fileSize: body.fileSize ?? null,
        verified: body.verified ?? true,
        verifiedBy: body.verifiedBy ?? auth.session.name,
        verifiedAt: body.verified === false ? null : new Date(),
        isFeatured,
        status: body.status ?? "PUBLISHED",
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      },
    });

    return NextResponse.json(
      { item: serializeDisclosure(created) },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/disclosures error:", err);
    return jsonError("Failed to create disclosure", 500);
  }
}
