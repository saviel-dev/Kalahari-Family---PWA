let firebaseAdminAppPromise;
let firebaseAdminFirestorePromise;

function parseServiceAccountJson(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  // Permitir también JSON codificado en base64 (práctico en variables de entorno de Vercel)
  const decoded = Buffer.from(trimmed, "base64").toString("utf8").trim();
  return JSON.parse(decoded);
}

export async function getFirebaseAdminApp() {
  if (!firebaseAdminAppPromise) {
    firebaseAdminAppPromise = (async () => {
      const { applicationDefault, cert, getApps, initializeApp } = await import(
        "firebase-admin/app"
      );
      const projectId =
        process.env.FIREBASE_ADMIN_PROJECT_ID ||
        process.env.FIREBASE_PROJECT_ID ||
        process.env.VITE_FIREBASE_PROJECT_ID;
      const serviceAccountJson =
        process.env.KALAHARI_FIREBASE_SERVICE_ACCOUNT_JSON ||
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      let credential;

      if (serviceAccountJson) {
        try {
          credential = cert(parseServiceAccountJson(serviceAccountJson));
        } catch {
          throw Object.assign(
            new Error("La configuración de credenciales de Firebase Admin no es válida."),
            { statusCode: 503 }
          );
        }
      } else if (clientEmail && privateKey && projectId) {
        credential = cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, "\n"),
        });
      } else {
        credential = applicationDefault();
      }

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
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(await getFirebaseAdminApp());
}

export async function getFirebaseAdminFirestore() {
  if (!firebaseAdminFirestorePromise) {
    firebaseAdminFirestorePromise = (async () => {
      const { getFirestore } = await import("firebase-admin/firestore");
      return getFirestore(await getFirebaseAdminApp());
    })();
  }
  return firebaseAdminFirestorePromise;
}
