import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { jsonError, parsePositiveInt, requireAdmin } from "@/app/api/_utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: rawId } = await params;
    const programId = parsePositiveInt(rawId);
    if (!programId) return jsonError("Invalid program id", 400);

    const rows = await prisma.programRegistration.findMany({
      where: { programId },
      orderBy: { createdAt: "desc" },
    });

    const items = rows.map((row) => ({
      id: row.id,
      programId: row.programId,
      fullName: row.fullName,
      age: row.age,
      purok: row.purok,
      contactEmail: row.contactEmail,
      createdAt: row.createdAt.toISOString(),
    }));

    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error("GET /api/programs/[id]/register error:", err);
    return jsonError("Failed to load event registrations", 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await params;
    const programId = parsePositiveInt(rawId);
    if (!programId) return jsonError("Invalid program id", 400);

    const body = (await request.json()) as {
      fullName?: string;
      age?: number | string;
      purok?: string;
      contactEmail?: string;
    };

    const fullName = body.fullName?.trim() ?? "";
    const purok = body.purok?.trim() ?? "";
    const age = Number(body.age);
    const contactEmail = body.contactEmail?.trim() || null;

    if (fullName.length < 2) {
      return jsonError("Please enter your full name.", 400);
    }
    if (!purok) {
      return jsonError("Please enter your purok or zone.", 400);
    }
    if (!Number.isInteger(age) || age < 15 || age > 30) {
      return jsonError(
        "Katipunan ng Kabataan registration is open to ages 15–30 (RA 10742).",
        400
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const program = await tx.program.findUnique({
        where: { id: programId },
      });
      if (!program) {
        return { error: jsonError("Program not found", 404) } as const;
      }
      if (program.status === "CANCELLED" || program.status === "COMPLETED") {
        return {
          error: jsonError("Registration is closed for this event.", 400),
        } as const;
      }
      if (
        program.capacity !== null &&
        program.registeredCount >= program.capacity
      ) {
        return {
          error: jsonError("This event has reached full capacity.", 409),
        } as const;
      }

      const registration = await tx.programRegistration.create({
        data: {
          programId,
          fullName,
          age,
          purok,
          contactEmail,
        },
      });

      const updated = await tx.program.update({
        where: { id: programId },
        data: { registeredCount: { increment: 1 } },
      });

      return {
        registration: {
          id: registration.id,
          programId: registration.programId,
          fullName: registration.fullName,
          age: registration.age,
          purok: registration.purok,
          contactEmail: registration.contactEmail,
          createdAt: registration.createdAt.toISOString(),
        },
        registeredCount: updated.registeredCount,
      } as const;
    });

    if ("error" in result) {
      return result.error;
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/programs/[id]/register error:", err);
    return jsonError("Unable to complete event registration", 500);
  }
}
