import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import type { AdminRole, AdminUserDTO } from "@/lib/types";
import { jsonError } from "@/app/api/_utils";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return jsonError("Email and password are required", 400);
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin || !admin.isActive) {
      return jsonError("Invalid credentials", 401);
    }

    const valid = verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return jsonError("Invalid credentials", 401);
    }

    const updated = await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signSessionToken({
      sub: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role as AdminRole,
    });

    const userDto: AdminUserDTO = {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role as AdminRole,
      isActive: updated.isActive,
      lastLoginAt: updated.lastLoginAt?.toISOString() ?? null,
    };

    const response = NextResponse.json({ user: userDto });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return jsonError("Failed to sign in", 500);
  }
}
