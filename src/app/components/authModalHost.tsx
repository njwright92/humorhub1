"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { createServerSession } from "@/app/lib/auth-client";
import {
  clearGoogleRedirectPending,
  consumeGoogleRedirectPending,
  isGoogleRedirectPending,
  logAuthFailure,
  logAuthStage,
} from "@/app/lib/auth-diagnostics";
import { useToast } from "./ToastContext";
import { useSession } from "./SessionContext";
import { useProtectedNavigation } from "./useProtectedNavigation";

const AuthModal = dynamic(() => import("./authModal"));
let redirectSessionPromise: Promise<boolean> | undefined;

function completeGoogleRedirect(): Promise<boolean> {
  redirectSessionPromise ??= (async () => {
    if (isGoogleRedirectPending() === false) return false;

    let stage = "get_redirect_result";
    try {
      const [{ getRedirectResult }, { getAuth }] = await Promise.all([
        import("firebase/auth"),
        import("@/app/lib/firebase-auth"),
      ]);
      const result = await getRedirectResult(getAuth());
      const redirectWasPending = consumeGoogleRedirectPending();
      if (!result) {
        if (redirectWasPending) {
          logAuthFailure("get_redirect_result_missing", {
            code: "auth/no-redirect-result",
          });
        }
        return false;
      }
      logAuthStage("firebase_redirect_result_received");

      stage = "get_firebase_id_token";
      const idToken = await result.user.getIdToken();
      logAuthStage("firebase_id_token_obtained");

      stage = "post_session_login";
      await createServerSession(idToken);
      return true;
    } catch (error) {
      clearGoogleRedirectPending();
      logAuthFailure(stage, error);
      throw error;
    }
  })();
  return redirectSessionPromise;
}

export default function AuthModalHost() {
  const { isAuthModalOpen, setIsAuthModalOpen, refreshSession } = useSession();
  const { handleLoginSuccess } = useProtectedNavigation();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;

    void completeGoogleRedirect()
      .then(async (signedIn) => {
        const session = await refreshSession();
        if (!active || !signedIn) return;
        if (!session.signedIn) {
          logAuthFailure("verify_server_session", {
            code: "auth/session-not-authenticated",
          });
          throw new Error("Google sign-in session was not established.");
        }
        logAuthStage("server_session_verified", { signedIn: true });
        showToast("Google sign-in successful!", "success");
        handleLoginSuccess();
      })
      .catch(() => {
        if (active) showToast("Google sign-in failed.", "error");
        void refreshSession();
      });

    return () => {
      active = false;
    };
  }, [handleLoginSuccess, refreshSession, showToast]);

  if (!isAuthModalOpen) return null;

  return (
    <AuthModal
      isOpen={isAuthModalOpen}
      onClose={() => setIsAuthModalOpen(false)}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}
