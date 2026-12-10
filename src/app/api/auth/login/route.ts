import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import type { AdminRole, AdminUserDTO } from "@/lib/types";
import { jsonError } from "@/app/api/_utils";

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getRateKey(request: NextRequest, email: string): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "local";
  return `${ip}:${email}`;
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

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

    const rateKey = getRateKey(request, email);
    if (isRateLimited(rateKey)) {
      return jsonError(
        "Too many sign-in attempts. Please wait a few minutes before trying again.",
        429
      );
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin || !admin.isActive) {
      recordFailure(rateKey);
      return jsonError("Invalid credentials", 401);
    }

    const valid = verifyPassword(password, admin.passwordHash);
    if (!valid) {
      recordFailure(rateKey);
      return jsonError("Invalid credentials", 401);
    }

    loginAttempts.delete(rateKey);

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

    const isSecure =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:";

    const response = NextResponse.json({ user: userDto });
    response.cookies.set({
      ...getSessionCookieOptions(undefined, isSecure),
      value: token,
    });
    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return jsonError("Failed to sign in", 500);
  }
}
