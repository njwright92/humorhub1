import "server-only";

import type { Auth } from "firebase-admin/auth";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "__session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

// Signed-out requests and logout only need the cookie helpers.
export async function verifySessionCookie(cookie: string) {
  const { getServerAuth } = await import("./firebase-admin");
  return getServerAuth().verifySessionCookie(cookie);
}

export async function createSessionCookieFromIdToken(
  idToken: string,
  auth: Auth,
) {
  return auth.createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
  });
}

export function setSessionCookie(response: NextResponse, value: string) {
  response.cookies.set(SESSION_COOKIE_NAME, value, {
    ...cookieOptions,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...cookieOptions,
    maxAge: 0,
  });
}
