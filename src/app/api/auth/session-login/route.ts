import { NextRequest } from "next/server";
import { jsonResponse } from "@/app/lib/auth-helpers";
import {
  createSessionCookieFromIdToken,
  setSessionCookie,
} from "@/app/lib/auth-session";
import {
  getSafeAuthErrorCode,
  logAuthFailure,
  logAuthStage,
} from "@/app/lib/auth-diagnostics";
import { getServerAuth } from "@/app/lib/firebase-admin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let stage = "parse_request_body";
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("idToken" in body) ||
      typeof body.idToken !== "string" ||
      body.idToken.length === 0
    ) {
      logAuthFailure("validate_request_body", {
        code: "auth/missing-id-token",
      });
      return jsonResponse({ success: false, error: "Missing idToken" }, 400);
    }
    logAuthStage("session_login_request_validated");

    stage = "firebase_admin_initialize";
    const auth = getServerAuth();
    logAuthStage("firebase_admin_initialized");

    stage = "firebase_admin_verify_id_token_and_create_session_cookie";
    const sessionCookie = await createSessionCookieFromIdToken(
      body.idToken,
      auth,
    );
    logAuthStage("firebase_admin_session_cookie_created");

    stage = "set_http_only_session_cookie";
    const response = jsonResponse({ success: true });
    setSessionCookie(response, sessionCookie);
    logAuthStage("http_only_session_cookie_set");
    return response;
  } catch (error) {
    const errorCode = getSafeAuthErrorCode(error);
    logAuthFailure(stage, error);
    return jsonResponse(
      { success: false, error: "Invalid token", errorCode },
      401,
    );
  }
}
