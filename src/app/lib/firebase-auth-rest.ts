import "server-only";

import { jsonResponse } from "./auth-helpers";
import {
  createSessionCookieFromIdToken,
  setSessionCookie,
} from "./auth-session";
import { getServerAuth } from "./firebase-admin";

type FirebaseAuthError = {
  error: { message?: string };
};

function mapFirebaseAuthErrorCode(code?: string): string {
  switch (code) {
    case "EMAIL_EXISTS":
      return "auth/email-already-in-use";
    case "EMAIL_NOT_FOUND":
      return "auth/user-not-found";
    case "INVALID_PASSWORD":
      return "auth/wrong-password";
    case "INVALID_LOGIN_CREDENTIALS":
      return "auth/invalid-credential";
    case "WEAK_PASSWORD":
      return "auth/weak-password";
    case "INVALID_EMAIL":
      return "auth/invalid-email";
    case "MISSING_PASSWORD":
      return "auth/missing-password";
    case "OPERATION_NOT_ALLOWED":
      return "auth/operation-not-allowed";
    case "TOO_MANY_ATTEMPTS_TRY_LATER":
      return "auth/too-many-requests";
    default:
      return "auth/unknown";
  }
}

async function callIdentityToolkit(
  endpoint: "accounts:signInWithPassword" | "accounts:signUp",
  body: { email: string; password: string; returnSecureToken: true },
): Promise<{ idToken: string }> {
  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing FIREBASE_API_KEY environment variable");
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const error = (await res.json()) as FirebaseAuthError;
    const message = error?.error?.message;
    const code = mapFirebaseAuthErrorCode(message);
    const err = new Error(message || "Auth request failed");
    (err as { code?: string }).code = code;
    throw err;
  }

  return res.json();
}

export async function handlePasswordAuth(
  request: Request,
  mode: "login" | "signup",
) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };
    if (!email || !password) {
      return jsonResponse(
        { success: false, error: "Email and password are required" },
        400,
      );
    }

    const { idToken } = await callIdentityToolkit(
      mode === "login" ? "accounts:signInWithPassword" : "accounts:signUp",
      { email, password, returnSecureToken: true },
    );
    const sessionCookie = await createSessionCookieFromIdToken(
      idToken,
      getServerAuth(),
    );
    const response = jsonResponse({ success: true });
    setSessionCookie(response, sessionCookie);
    return response;
  } catch (error) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "auth/unknown";
    return jsonResponse(
      { success: false, errorCode },
      mode === "login" ? 401 : 400,
    );
  }
}
