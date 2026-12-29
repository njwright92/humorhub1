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
  const data = (await res.json()) as { success?: boolean };

  if (!res.ok || !data.success) {
    throw new Error("Failed to create the server session.");
  }
}

export async function getSession(): Promise<SessionInfo> {
  try {
    const res = await fetch("/api/auth/session", {
      next: { revalidate: 240 },
      credentials: "include",
    });
    const data = (await res.json()) as {
      success?: boolean;
      signedIn?: boolean;
      uid?: string;
      email?: string;
    };

    if (!res.ok || !data.success) return { signedIn: false };
    return {
      signedIn: Boolean(data.signedIn),
      uid: data.uid,
      email: data.email,
    };
  } catch {
    return { signedIn: false };
  }
}
