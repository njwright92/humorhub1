import { logAuthFailure, logAuthStage } from "./auth-diagnostics";

export type SessionInfo = {
  signedIn: boolean;
  uid?: string;
  email?: string;
};

export async function createServerSession(idToken: string): Promise<void> {
  const res = await fetch("/api/auth/session-login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ idToken }),
  });
  let data: { success?: boolean; errorCode?: string };
  try {
    data = (await res.json()) as {
      success?: boolean;
      errorCode?: string;
    };
  } catch (error) {
    logAuthFailure("session_login_response_body", error, res.status);
    throw new Error("Failed to create the server session.", { cause: error });
  }

  if (!res.ok || !data.success) {
    logAuthFailure(
      "session_login_response",
      { code: data.errorCode || "auth/session-login-failed" },
      res.status,
    );
    throw new Error("Failed to create the server session.");
  }
  logAuthStage("session_login_response", { status: res.status });
}

export async function getSession(): Promise<SessionInfo> {
  let status: number | undefined;
  try {
    const res = await fetch("/api/auth/session", {
      cache: "no-store",
      credentials: "include",
    });
    status = res.status;
    const data = (await res.json()) as {
      success?: boolean;
      signedIn?: boolean;
      uid?: string;
      email?: string;
    };

    if (!res.ok || !data.success) {
      logAuthFailure(
        "session_status_response",
        { code: "session-status-failed" },
        res.status,
      );
      return { signedIn: false };
    }
    logAuthStage("session_status_response", {
      status: res.status,
      signedIn: Boolean(data.signedIn),
    });
    return {
      signedIn: Boolean(data.signedIn),
      uid: data.uid,
      email: data.email,
    };
  } catch (error) {
    logAuthFailure("session_status_request", error, status);
    return { signedIn: false };
  }
}
