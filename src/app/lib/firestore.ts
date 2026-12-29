import "server-only";

import { Firestore } from "firebase-admin/firestore";
import { GoogleAuth, JWT } from "google-auth-library";
import { getAdminApp, getServiceAccount } from "./firebase-admin";

let adminDb: Firestore | undefined;

export function getServerDb(): Firestore {
  if (adminDb) return adminDb;

  getAdminApp();
  const { projectId, clientEmail, privateKey } = getServiceAccount();
  const auth = new GoogleAuth({
    authClient: new JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    }),
  });

  adminDb = new Firestore({ projectId, auth, preferRest: true });
  return adminDb;
}
