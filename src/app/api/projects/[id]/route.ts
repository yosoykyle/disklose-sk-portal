import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { ProjectDTO, ProjectStatus } from "@/lib/types";
import { jsonError, parsePositiveInt, requireAdmin } from "@/app/api/_utils";

function serializeProject(row: {
  id: number;
  title: string;
  titleFil: string | null;
  description: string;
  category: string;
  location: string;
  status: string;
  progress: number;
  budget: number;
  spent: number;
  startDate: Date | null;
  targetEndDate: Date | null;
  leadOfficial: string;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ProjectDTO {
  return {
    ...row,
    status: row.status as ProjectStatus,
    startDate: row.startDate?.toISOString() ?? null,
    targetEndDate: row.targetEndDate?.toISOString() ?? null,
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
    if (!id) return jsonError("Invalid project id", 400);

    const row = await prisma.project.findUnique({ where: { id } });
    if (!row) return jsonError("Project not found", 404);

    return NextResponse.json({ item: serializeProject(row) });
  } catch (err) {
    console.error("GET /api/projects/[id] error:", err);
    return jsonError("Failed to fetch project", 500);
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
    if (!id) return jsonError("Invalid project id", 400);

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return jsonError("Project not found", 404);

    const body = (await request.json()) as Partial<ProjectDTO>;
    const progress =
      typeof body.progress === "number"
        ? Math.max(0, Math.min(100, body.progress))
        : existing.progress;

    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: body.title ?? existing.title,
        titleFil:
          body.titleFil !== undefined ? body.titleFil : existing.titleFil,
        description: body.description ?? existing.description,
        category: body.category ?? existing.category,
        location: body.location ?? existing.location,
        status: body.status ?? existing.status,
        progress,
        budget: body.budget ?? existing.budget,
        spent: body.spent ?? existing.spent,
        startDate:
          body.startDate !== undefined
            ? body.startDate
              ? new Date(body.startDate)
              : null
            : existing.startDate,
        targetEndDate:
          body.targetEndDate !== undefined
            ? body.targetEndDate
              ? new Date(body.targetEndDate)
              : null
            : existing.targetEndDate,
        leadOfficial: body.leadOfficial ?? existing.leadOfficial,
        imageUrl:
          body.imageUrl !== undefined ? body.imageUrl : existing.imageUrl,
      },
    });

    return NextResponse.json({ item: serializeProject(updated) });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return jsonError("Failed to update project", 500);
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
    if (!id) return jsonError("Invalid project id", 400);

    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return jsonError("Failed to delete project", 500);
  }
}
