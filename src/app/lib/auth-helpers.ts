import "server-only";

import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionCookie } from "./auth-session";
import type { ApiResponse } from "@/app/lib/types";

type AuthResult =
  { success: true; uid: string } | { success: false; response: NextResponse };

export async function authenticateRequest(
  request: NextRequest,
): Promise<AuthResult> {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (sessionCookie) {
    try {
      const decoded = await verifySessionCookie(sessionCookie);
      return { success: true, uid: decoded.uid };
    } catch {
      // Fall back to bearer token for legacy callers.
    }
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return {
      success: false,
      response: jsonResponse(
        { success: false, error: "Missing authorization header" },
        401,
      ),
    };
  }

  try {
    const { getServerAuth } = await import("./firebase-admin");
    const { uid } = await getServerAuth().verifyIdToken(authHeader.slice(7));
    if (uid) return { success: true, uid };
  } catch {
    // Never return Firebase errors to the caller.
  }

  return {
    success: false,
    response: jsonResponse(
      { success: false, error: "Invalid or expired token" },
      401,
    ),
  };
}

export function jsonResponse<T>(body: ApiResponse<T>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
