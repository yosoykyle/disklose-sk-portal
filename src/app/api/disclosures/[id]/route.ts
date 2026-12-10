import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type {
  DisclosureCategory,
  DisclosureDTO,
  DisclosureStatus,
} from "@/lib/types";
import { jsonError, parsePositiveInt, requireAdmin } from "@/app/api/_utils";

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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: rawId } = await params;
    const id = parsePositiveInt(rawId);
    if (!id) return jsonError("Invalid disclosure id", 400);

    const row = await prisma.disclosure.findUnique({ where: { id } });
    if (!row) return jsonError("Disclosure not found", 404);

    return NextResponse.json({ item: serializeDisclosure(row) });
  } catch (err) {
    console.error("GET /api/disclosures/[id] error:", err);
    return jsonError("Failed to fetch disclosure", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: rawId } = await params;
    const id = parsePositiveInt(rawId);
    if (!id) return jsonError("Invalid disclosure id", 400);

    const existing = await prisma.disclosure.findUnique({ where: { id } });
    if (!existing) return jsonError("Disclosure not found", 404);

    const body = (await request.json()) as Partial<DisclosureDTO>;
    const nextFeatured =
      body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;
    if (body.isFeatured === true) {
      await prisma.disclosure.updateMany({
        where: { isFeatured: true, NOT: { id } },
        data: { isFeatured: false },
      });
    }

    const updated = await prisma.disclosure.update({
      where: { id },
      data: {
        referenceCode: body.referenceCode ?? existing.referenceCode,
        titleEn: body.titleEn ?? existing.titleEn,
        titleFil: body.titleFil ?? existing.titleFil,
        summaryEn: body.summaryEn ?? existing.summaryEn,
        summaryFil: body.summaryFil ?? existing.summaryFil,
        bodyEn: body.bodyEn ?? existing.bodyEn,
        bodyFil: body.bodyFil ?? existing.bodyFil,
        category: body.category ?? existing.category,
        fiscalYear: body.fiscalYear ?? existing.fiscalYear,
        quarter: body.quarter ?? existing.quarter,
        fileUrl: body.fileUrl !== undefined ? body.fileUrl : existing.fileUrl,
        fileName: body.fileName !== undefined ? body.fileName : existing.fileName,
        fileSize: body.fileSize !== undefined ? body.fileSize : existing.fileSize,
        verified: body.verified ?? existing.verified,
        verifiedBy:
          body.verifiedBy !== undefined ? body.verifiedBy : existing.verifiedBy,
        verifiedAt:
          body.verified === true && !existing.verifiedAt
            ? new Date()
            : existing.verifiedAt,
        isFeatured: nextFeatured,
        status: body.status ?? existing.status,
      },
    });

    return NextResponse.json({ item: serializeDisclosure(updated) });
  } catch (err) {
    console.error("PATCH /api/disclosures/[id] error:", err);
    return jsonError("Failed to update disclosure", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: rawId } = await params;
    const id = parsePositiveInt(rawId);
    if (!id) return jsonError("Invalid disclosure id", 400);

    await prisma.disclosure.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/disclosures/[id] error:", err);
    return jsonError("Failed to delete disclosure", 500);
  }
}
