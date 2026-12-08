let firebaseAdminAppPromise;
let firebaseAdminFirestorePromise;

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
      const serviceAccountJson = process.env.KALAHARI_FIREBASE_SERVICE_ACCOUNT_JSON;
      let credential;

      if (serviceAccountJson) {
        try {
          credential = cert(JSON.parse(serviceAccountJson));
        } catch {
          throw Object.assign(
            new Error("La configuración de credenciales de Firebase Admin no es válida."),
            { statusCode: 503 }
          );
        }
      } else {
        credential = applicationDefault();
      }

      const appName = "kalahari-phase1-api";
      return (
        getApps().find((candidate) => candidate.name === appName) ||
        initializeApp({ credential, projectId }, appName)
      );
    })();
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
