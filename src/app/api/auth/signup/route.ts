import { handlePasswordAuth } from "@/app/lib/firebase-auth-rest";

export const runtime = "nodejs";

export function POST(request: Request) {
  return handlePasswordAuth(request, "signup");
}
