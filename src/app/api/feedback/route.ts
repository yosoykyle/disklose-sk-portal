import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type {
  FeedbackCategory,
  FeedbackStatus,
  YouthFeedbackDTO,
} from "@/lib/types";
import { jsonError, requireAdmin } from "@/app/api/_utils";

function serializeFeedback(
  row: {
    id: number;
    trackingCode: string;
    authorName: string;
    authorEmail: string | null;
    purok: string | null;
    category: string;
    subject: string;
    message: string;
    status: string;
    adminResponse: string | null;
    respondedBy: string | null;
    respondedAt: Date | null;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  isAdmin: boolean,
): YouthFeedbackDTO {
  return {
    ...row,
    authorEmail: isAdmin ? row.authorEmail : null,
    category: row.category as FeedbackCategory,
    status: row.status as FeedbackStatus,
    respondedAt: row.respondedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    const isAdmin = Boolean(session);

    const sp = request.nextUrl.searchParams;
    const status = sp.get("status")?.trim() || "";
    const category = sp.get("category")?.trim() || "";
    const search = sp.get("search")?.trim() || "";

    const where: Prisma.YouthFeedbackWhereInput = {};
    if (!isAdmin) {
      where.isPublic = true;
    }
    if (status && status !== "ALL") {
      where.status = status as FeedbackStatus;
    }
    if (category && category !== "ALL") {
      where.category = category as FeedbackCategory;
    }
    if (search) {
      where.OR = [
        { trackingCode: { contains: search } },
        { subject: { contains: search } },
        { message: { contains: search } },
      ];
    }

    const [rows, pendingCount] = await Promise.all([
      prisma.youthFeedback.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      prisma.youthFeedback.count({ where: { status: "PENDING" } }),
    ]);

    const items = rows.map((r) => serializeFeedback(r, isAdmin));
    return NextResponse.json({ items, total: items.length, pendingCount });
  } catch (err) {
    console.error("GET /api/feedback error:", err);
    return jsonError("Failed to fetch youth feedback", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      authorName?: string;
      authorEmail?: string;
      purok?: string;
      category?: FeedbackCategory;
      subject?: string;
      message?: string;
      isPublic?: boolean;
    };

    if (!body.subject?.trim() || !body.message?.trim()) {
      return jsonError("subject and message are required", 400);
    }

    const latest = await prisma.youthFeedback.findFirst({
      orderBy: { id: "desc" },
      select: { id: true },
    });
    const rand = Math.random().toString(36).slice(2, 4).toUpperCase();
    const trackingCode = `FB-${110 + (latest?.id ?? 0)}-${rand}`;

    const created = await prisma.youthFeedback.create({
      data: {
        trackingCode,
        authorName: body.authorName?.trim() || "Anonymous Youth",
        authorEmail: body.authorEmail?.trim() || null,
        purok: body.purok?.trim() || null,
        category: body.category ?? "OTHER",
        subject: body.subject.trim(),
        message: body.message.trim(),
        status: "PENDING",
        isPublic: body.isPublic ?? true,
      },
    });

    return NextResponse.json(
      { item: serializeFeedback(created, false) },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return jsonError("Failed to submit feedback", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      id?: number;
      status?: FeedbackStatus;
      adminResponse?: string;
      isPublic?: boolean;
    };

    if (!body.id) return jsonError("Feedback id is required", 400);

    const existing = await prisma.youthFeedback.findUnique({
      where: { id: body.id },
    });
    if (!existing) return jsonError("Feedback item not found", 404);

    const hasNewResponse =
      typeof body.adminResponse === "string" &&
      body.adminResponse.trim().length > 0;

    const updated = await prisma.youthFeedback.update({
      where: { id: body.id },
      data: {
        status:
          body.status ?? (hasNewResponse ? "RESPONDED" : existing.status),
        adminResponse:
          body.adminResponse !== undefined
            ? body.adminResponse
            : existing.adminResponse,
        respondedBy: hasNewResponse ? auth.session.name : existing.respondedBy,
        respondedAt: hasNewResponse ? new Date() : existing.respondedAt,
        isPublic: body.isPublic ?? existing.isPublic,
      },
    });

    return NextResponse.json({ item: serializeFeedback(updated, true) });
  } catch (err) {
    console.error("PATCH /api/feedback error:", err);
    return jsonError("Failed to update feedback", 500);
  }
}
