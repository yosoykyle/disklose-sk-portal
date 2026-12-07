import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type {
  FeedbackCategory,
  FeedbackStatus,
  YouthFeedbackDTO,
} from "@/lib/types";
import { jsonError, parsePositiveInt, requireAdmin } from "@/app/api/_utils";

function serializeFeedback(row: {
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
}): YouthFeedbackDTO {
  return {
    ...row,
    category: row.category as FeedbackCategory,
    status: row.status as FeedbackStatus,
    respondedAt: row.respondedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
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
    if (!id) return jsonError("Invalid feedback id", 400);

    const existing = await prisma.youthFeedback.findUnique({ where: { id } });
    if (!existing) return jsonError("Feedback item not found", 404);

    const body = (await request.json()) as {
      status?: FeedbackStatus;
      adminResponse?: string;
      isPublic?: boolean;
    };

    const hasNewResponse =
      typeof body.adminResponse === "string" &&
      body.adminResponse.trim().length > 0;

    const updated = await prisma.youthFeedback.update({
      where: { id },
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

    return NextResponse.json({ item: serializeFeedback(updated) });
  } catch (err) {
    console.error("PATCH /api/feedback/[id] error:", err);
    return jsonError("Failed to update feedback", 500);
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
    if (!id) return jsonError("Invalid feedback id", 400);

    await prisma.youthFeedback.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/feedback/[id] error:", err);
    return jsonError("Failed to delete feedback", 500);
  }
}
