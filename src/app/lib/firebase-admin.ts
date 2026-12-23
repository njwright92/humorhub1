import { Firestore } from "firebase-admin/firestore";
import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth as getAdminAuth, type Auth } from "firebase-admin/auth";
import { GoogleAuth, JWT } from "google-auth-library";
import {
  getStorage as getAdminStorage,
  type Storage,
} from "firebase-admin/storage";

let adminApp: App | undefined;
let adminAuth: Auth | undefined;
let adminDb: Firestore | undefined;
let adminStorage: Storage | undefined;

function getServiceAccount() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin SDK environment variables. " +
        "Please check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY",
    );
  }

  return { projectId, clientEmail, privateKey };
}

function getAdminApp(): App {
  if (adminApp) return adminApp;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    adminApp = existingApps[0];
    return adminApp;
  }

  const serviceAccount = getServiceAccount();

  adminApp = initializeApp({
    credential: cert(serviceAccount),
  });

  return adminApp;
}

export function getServerAuth(): Auth {
  if (adminAuth) return adminAuth;
  adminAuth = getAdminAuth(getAdminApp());
  return adminAuth;
}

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

  const firestoreSettings = {
    projectId,
    auth,
    preferRest: true,
  };
  adminDb = new Firestore(firestoreSettings);
  return adminDb;
}

export function getServerStorage(): Storage {
  if (adminStorage) return adminStorage;
  adminStorage = getAdminStorage(getAdminApp());
  return adminStorage;
}

export async function verifyIdToken(token: string) {
  try {
    const auth = getServerAuth();
    const decodedToken = await auth.verifyIdToken(token);
    return { valid: true, uid: decodedToken.uid, decodedToken };
  } catch {
    return { valid: false, uid: null, decodedToken: null };
  }
}
