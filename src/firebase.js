import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || "",
};

const requiredConfigKeys = [
  "apiKey",
  "authDomain",
  "projectId",
  "appId",
];

const missingConfigKeys = requiredConfigKeys.filter((key) => {
  const value = firebaseConfig[key];
  return !value || /^(TU_|YOUR_|CHANGE_ME|PLACEHOLDER)/i.test(value);
});

export const firebaseConfigurationError = missingConfigKeys.length
  ? "Firebase no está configurado. Completa las variables VITE_FIREBASE_* requeridas en .env y reinicia la aplicación."
  : "";

const firebaseApp = firebaseConfigurationError
  ? null
  : getApps().length
    ? getApp()
    : initializeApp(firebaseConfig);

export const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;
export const firestoreDb = firebaseApp ? getFirestore(firebaseApp) : null;

const authErrorMessages = {
  "auth/account-exists-with-different-credential":
    "Ya existe una cuenta con ese correo. Inicia sesión con el método que usaste al registrarte.",
  "auth/admin-restricted-operation":
    "Este método de registro está deshabilitado. Habilítalo en Firebase Authentication.",
  "auth/cancelled-popup-request": "Ya hay una ventana de Google abierta. Completa esa solicitud antes de iniciar otra.",
  "auth/configuration-not-found":
    "Firebase Authentication aún no está inicializado. En Firebase Console, abre Build > Authentication > Get started; luego habilita Google y Email/Password en Sign-in method.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo electrónico.",
  "auth/invalid-credential": "El correo o la contraseña no son correctos.",
  "auth/invalid-email": "Escribe un correo electrónico válido.",
  "auth/operation-not-allowed":
    "El proveedor solicitado está deshabilitado. En Firebase Console, abre Authentication > Sign-in method y habilita Google o Email/Password.",
  "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.",
  "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de completar el acceso.",
  "auth/unauthorized-domain":
    "Este dominio no está autorizado. Añade localhost o tu dominio en Authentication > Settings > Authorized domains.",
  "auth/user-disabled": "Esta cuenta está desactivada. Contacta al administrador.",
  "auth/user-not-found": "No hay una cuenta registrada con ese correo electrónico.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/wrong-password": "El correo o la contraseña no son correctos.",
  "auth/network-request-failed": "No se pudo conectar con Firebase. Revisa tu conexión a internet.",
  "auth/too-many-requests": "Se bloquearon temporalmente los intentos. Espera un momento y vuelve a intentarlo.",
  "auth/invalid-api-key": "La clave de Firebase no es válida. Revisa la configuración de la aplicación.",
};

export function getFirebaseAuthErrorMessage(error) {
  if (error?.message === firebaseConfigurationError && firebaseConfigurationError) {
    return firebaseConfigurationError;
  }

  if (authErrorMessages[error?.code]) {
    return authErrorMessages[error.code];
  }

  return `No se pudo completar la autenticación. Código: ${error?.code || "desconocido"}. Inténtalo de nuevo.`;
}
