"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { getRedirectResult } from "firebase/auth";
import { createServerSession } from "@/app/lib/auth-client";
import { getAuth } from "@/app/lib/firebase-auth";
import { useToast } from "./ToastContext";
import { useSession } from "./SessionContext";
import { useProtectedNavigation } from "./useProtectedNavigation";

const AuthModal = dynamic(() => import("./authModal"));
let redirectSessionPromise: Promise<boolean> | undefined;

function completeGoogleRedirect(): Promise<boolean> {
  redirectSessionPromise ??= (async () => {
    const result = await getRedirectResult(getAuth());
    if (!result) return false;

    await createServerSession(await result.user.getIdToken());
    return true;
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
          throw new Error("Google sign-in session was not established.");
        }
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
