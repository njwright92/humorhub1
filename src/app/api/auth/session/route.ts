import { NextRequest } from "next/server";
import { jsonResponse } from "@/app/lib/auth-helpers";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  verifySessionCookie,
} from "@/app/lib/auth-session";
import { logAuthFailure, logAuthStage } from "@/app/lib/auth-diagnostics";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return jsonResponse({ success: true, signedIn: false });
  }

  try {
    const decoded = await verifySessionCookie(sessionCookie);
    logAuthStage("verify_session_cookie_succeeded");

    return jsonResponse({
      success: true,
      signedIn: true,
      uid: decoded.uid,
      email: decoded.email,
    });
  } catch (error) {
    logAuthFailure("verify_session_cookie", error);
    const response = jsonResponse({ success: true, signedIn: false });
    clearSessionCookie(response);
    return response;
  }
}
