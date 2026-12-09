import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let firebaseAdminAppPromise;
let firebaseAdminFirestorePromise;

function parseServiceAccountJson(rawValue) {
  let trimmed = String(rawValue || "").trim();
  if (!trimmed) return null;
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  const parsed = trimmed.startsWith("{")
    ? JSON.parse(trimmed)
    : JSON.parse(Buffer.from(trimmed, "base64").toString("utf8").trim());
  if (parsed && typeof parsed.private_key === "string") {
    parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
  }
  return parsed;
}

export async function getFirebaseAdminApp() {
  if (!firebaseAdminAppPromise) {
    firebaseAdminAppPromise = (async () => {
      const serviceAccountJson =
        process.env.KALAHARI_FIREBASE_SERVICE_ACCOUNT_JSON ||
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      let parsedServiceAccount = null;
      let credential;

      if (serviceAccountJson) {
        try {
          parsedServiceAccount = parseServiceAccountJson(serviceAccountJson);
          credential = cert(parsedServiceAccount);
        } catch (error) {
          console.error("[FirebaseAdmin] Error parseando credenciales:", error?.message || error);
          throw Object.assign(
            new Error("La configuración de credenciales de Firebase Admin no es válida."),
            { statusCode: 503 }
          );
        }
      } else if (clientEmail && privateKey) {
        credential = cert({
          projectId:
            process.env.FIREBASE_ADMIN_PROJECT_ID ||
            process.env.FIREBASE_PROJECT_ID ||
            process.env.VITE_FIREBASE_PROJECT_ID,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, "\n"),
        });
      } else {
        credential = applicationDefault();
      }

      const projectId =
        process.env.FIREBASE_ADMIN_PROJECT_ID ||
        process.env.FIREBASE_PROJECT_ID ||
        process.env.VITE_FIREBASE_PROJECT_ID ||
        parsedServiceAccount?.project_id;

      const appName = "kalahari-phase1-api";
      return (
        getApps().find((candidate) => candidate.name === appName) ||
        initializeApp({ credential, projectId }, appName)
      );
    })().catch((error) => {
      firebaseAdminAppPromise = null;
      throw error;
    });
  }

  return firebaseAdminAppPromise;
}

export async function getFirebaseAdminAuth() {
  return getAuth(await getFirebaseAdminApp());
}

export async function getFirebaseAdminFirestore() {
  if (!firebaseAdminFirestorePromise) {
    firebaseAdminFirestorePromise = (async () => {
      return getFirestore(await getFirebaseAdminApp());
    })().catch((error) => {
      firebaseAdminFirestorePromise = null;
      throw error;
    });
  }
  return firebaseAdminFirestorePromise;
}
