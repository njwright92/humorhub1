export const GOOGLE_REDIRECT_PENDING_KEY = "humorhub-google-redirect-pending";

const FIREBASE_ERROR_CODE = /^[a-z][a-z0-9-]*\/[a-z0-9-]+$/i;
const ERROR_NAME =
  /^(Error|TypeError|SyntaxError|RangeError|ReferenceError|URIError|SecurityError|AbortError|FirebaseError)$/;

export function getSafeAuthErrorCode(error: unknown): string {
  let code: unknown;

  if (typeof error === "object" && error !== null && "code" in error) {
    code = error.code;
  }

  if (typeof code === "string" && FIREBASE_ERROR_CODE.test(code)) {
    return code;
  }

  if (
    typeof code !== "string" &&
    error instanceof Error &&
    ERROR_NAME.test(error.name)
  ) {
    return error.name;
  }

  return "unknown";
}

export function logAuthStage(
  stage: string,
  details: { status?: number; signedIn?: boolean } = {},
): void {
  console.info("[auth-diagnostic]", { stage, ...details });
}

export function logAuthFailure(
  stage: string,
  error: unknown,
  status?: number,
): void {
  console.error("[auth-diagnostic]", {
    stage,
    code: getSafeAuthErrorCode(error),
    ...(status === undefined ? {} : { status }),
  });
}

export function markGoogleRedirectPending() {
  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, "1");
    }
  } catch (error) {
    logAuthFailure("mark_google_redirect_pending", error);
  }
}

export function isGoogleRedirectPending(): boolean | null {
  try {
    if (typeof window === "undefined") return null;

    return window.sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === "1";
  } catch (error) {
    logAuthFailure("check_google_redirect_pending", error);
    return null;
  }
}

export function consumeGoogleRedirectPending() {
  try {
    if (typeof window === "undefined") return false;

    const pending =
      window.sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === "1";
    window.sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
    return pending;
  } catch (error) {
    logAuthFailure("consume_google_redirect_pending", error);
    return false;
  }
}

export function clearGoogleRedirectPending() {
  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
    }
  } catch (error) {
    logAuthFailure("clear_google_redirect_pending", error);
  }
}
