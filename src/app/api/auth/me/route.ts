import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { AdminRole, AdminUserDTO } from "@/lib/types";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { user: null, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const admin = await prisma.adminUser.findUnique({
      where: { id: session.sub },
    });
    if (!admin || !admin.isActive) {
      return NextResponse.json(
        { user: null, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const userDto: AdminUserDTO = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role as AdminRole,
      isActive: admin.isActive,
      lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
    };

    return NextResponse.json({ user: userDto });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { user: null, error: "Internal server error" },
      { status: 500 },
    );
  }
}
