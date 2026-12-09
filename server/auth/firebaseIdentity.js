import { getFirebaseAdminAuth } from "../firebaseAdmin.js";

async function getAdminAuth() {
  return getFirebaseAdminAuth();
}

export function createFirebaseTokenVerifier({ authProvider = getAdminAuth } = {}) {
  return async function verifyFirebaseToken(token) {
    if (!token) {
      throw Object.assign(new Error("Autenticación requerida."), { statusCode: 401 });
    }

    let auth;
    try {
      auth = await authProvider();
    } catch (error) {
      console.error("[FirebaseAdmin] authProvider failed:", error?.code || error?.name || "", error?.message || error);
      if (error?.statusCode) throw error;
      throw Object.assign(
        new Error("Firebase Admin no está configurado para validar sesiones."),
        { statusCode: 503 }
      );
    }

    try {
      const decoded = await auth.verifyIdToken(token, true);
      if (!decoded.uid || !decoded.email) {
        throw new Error("El token no contiene una identidad de usuario válida.");
      }
      return {
        uid: decoded.uid,
        email: decoded.email.trim().toLowerCase(),
        displayName: decoded.name || decoded.email.split("@")[0],
        emailVerified: decoded.email_verified === true,
      };
    } catch {
      throw Object.assign(new Error("La sesión de Firebase no es válida o expiró."), {
        statusCode: 401,
      });
    }
  };
}
