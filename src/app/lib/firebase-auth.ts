import type { Auth } from "firebase/auth";
import { getAuth as firebaseGetAuth } from "firebase/auth";
import { app } from "./firebase-app";

let _auth: Auth | null = null;

export const getAuth = (): Auth => {
  if (_auth) return _auth;

  _auth = firebaseGetAuth(app);
  return _auth;
};
