import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { ProgramCategory, ProgramDTO, ProgramStatus } from "@/lib/types";
import { jsonError, parsePositiveInt, requireAdmin } from "@/app/api/_utils";

function serializeProgram(row: {
  id: number;
  title: string;
  titleFil: string | null;
  description: string;
  category: string;
  eventDate: Date;
  endDate: Date | null;
  timeLabel: string;
  location: string;
  organizer: string;
  capacity: number | null;
  registeredCount: number;
  status: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ProgramDTO {
  return {
    ...row,
    category: row.category as ProgramCategory,
    status: row.status as ProgramStatus,
    eventDate: row.eventDate.toISOString(),
    endDate: row.endDate?.toISOString() ?? null,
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
    if (!id) return jsonError("Invalid program id", 400);

    const row = await prisma.program.findUnique({ where: { id } });
    if (!row) return jsonError("Program not found", 404);

    return NextResponse.json({ item: serializeProgram(row) });
  } catch (err) {
    console.error("GET /api/programs/[id] error:", err);
    return jsonError("Failed to fetch program", 500);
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
    if (!id) return jsonError("Invalid program id", 400);

    const existing = await prisma.program.findUnique({ where: { id } });
    if (!existing) return jsonError("Program not found", 404);

    const body = (await request.json()) as Partial<ProgramDTO>;
    const updated = await prisma.program.update({
      where: { id },
      data: {
        title: body.title ?? existing.title,
        titleFil:
          body.titleFil !== undefined ? body.titleFil : existing.titleFil,
        description: body.description ?? existing.description,
        category: body.category ?? existing.category,
        eventDate: body.eventDate
          ? new Date(body.eventDate)
          : existing.eventDate,
        endDate:
          body.endDate !== undefined
            ? body.endDate
              ? new Date(body.endDate)
              : null
            : existing.endDate,
        timeLabel: body.timeLabel ?? existing.timeLabel,
        location: body.location ?? existing.location,
        organizer: body.organizer ?? existing.organizer,
        capacity:
          body.capacity !== undefined ? body.capacity : existing.capacity,
        registeredCount: body.registeredCount ?? existing.registeredCount,
        status: body.status ?? existing.status,
        isFeatured: body.isFeatured ?? existing.isFeatured,
      },
    });

    return NextResponse.json({ item: serializeProgram(updated) });
  } catch (err) {
    console.error("PATCH /api/programs/[id] error:", err);
    return jsonError("Failed to update program", 500);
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
    if (!id) return jsonError("Invalid program id", 400);

    await prisma.program.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/programs/[id] error:", err);
    return jsonError("Failed to delete program", 500);
  }
}
