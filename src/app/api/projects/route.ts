import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { ProjectDTO, ProjectStatus } from "@/lib/types";
import { jsonError, requireAdmin } from "@/app/api/_utils";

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

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const status = sp.get("status")?.trim() || "";
    const category = sp.get("category")?.trim() || "";
    const search = sp.get("search")?.trim() || "";

    const where: Prisma.ProjectWhereInput = {};
    if (status && status !== "ALL") {
      where.status = status as ProjectStatus;
    }
    if (category && category !== "ALL") {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    const rows = await prisma.project.findMany({
      where,
      orderBy: [{ status: "asc" }, { progress: "desc" }, { id: "asc" }],
    });

    const items = rows.map(serializeProject);
    const avgProgress =
      items.length > 0
        ? Math.round(
            items.reduce((sum, p) => sum + p.progress, 0) / items.length,
          )
        : 0;

    return NextResponse.json({ items, total: items.length, avgProgress });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return jsonError("Failed to fetch projects", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<ProjectDTO>;
    if (!body.title?.trim() || !body.description?.trim() || typeof body.budget !== "number") {
      return jsonError("title, description, and budget are required", 400);
    }

    const progress = Math.max(0, Math.min(100, body.progress ?? 0));
    const created = await prisma.project.create({
      data: {
        title: body.title.trim(),
        titleFil: body.titleFil?.trim() ?? null,
        description: body.description.trim(),
        category: body.category?.trim() || "Education",
        location: body.location?.trim() || "Brgy. San Lorenzo Ruiz",
        status: body.status ?? "ONGOING",
        progress,
        budget: body.budget,
        spent: body.spent ?? 0,
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        targetEndDate: body.targetEndDate ? new Date(body.targetEndDate) : null,
        leadOfficial: body.leadOfficial?.trim() || auth.session.name,
        imageUrl: body.imageUrl ?? null,
      },
    });

    return NextResponse.json(
      { item: serializeProject(created) },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return jsonError("Failed to create project", 500);
  }
}
