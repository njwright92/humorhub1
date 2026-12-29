import "server-only";

import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  verifySessionCookie,
} from "@/app/lib/auth-session";

export type ActionResult = { success: boolean; error?: string };

export async function requireUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await verifySessionCookie(sessionCookie);
    return decoded.uid;
  } catch {
    return null;
  }
}
