import { NextRequest, NextResponse } from "next/server";
import { getSessionCookieOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const isSecure =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.nextUrl.protocol === "https:";
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...getSessionCookieOptions(0, isSecure),
    value: "",
    expires: new Date(0),
  });
  return response;
}
