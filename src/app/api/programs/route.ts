import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { ProgramCategory, ProgramDTO, ProgramStatus } from "@/lib/types";
import { jsonError, requireAdmin } from "@/app/api/_utils";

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

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const category = sp.get("category")?.trim() || "";
    const status = sp.get("status")?.trim() || "";
    const search = sp.get("search")?.trim() || "";
    const featured = sp.get("featured");

    const where: Prisma.ProgramWhereInput = {};
    if (category && category !== "ALL") {
      where.category = category as ProgramCategory;
    }
    if (status && status !== "ALL") {
      where.status = status as ProgramStatus;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    const rows = await prisma.program.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { eventDate: "asc" }],
    });

    const items = rows.map(serializeProgram);
    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error("GET /api/programs error:", err);
    return jsonError("Failed to fetch programs", 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<ProgramDTO>;
    if (!body.title?.trim() || !body.description?.trim() || !body.eventDate) {
      return jsonError("title, description, and eventDate are required", 400);
    }

    const created = await prisma.program.create({
      data: {
        title: body.title.trim(),
        titleFil: body.titleFil?.trim() ?? null,
        description: body.description.trim(),
        category: body.category ?? "CIVIC",
        eventDate: new Date(body.eventDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        timeLabel: body.timeLabel?.trim() || "2:00 PM",
        location: body.location?.trim() || "Brgy. Covered Court",
        organizer: body.organizer?.trim() || "SK Council",
        capacity: body.capacity ?? null,
        registeredCount: body.registeredCount ?? 0,
        status: body.status ?? "UPCOMING",
        isFeatured: body.isFeatured ?? false,
      },
    });

    return NextResponse.json(
      { item: serializeProgram(created) },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/programs error:", err);
    return jsonError("Failed to create program", 500);
  }
}
