import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
} from "lucide-react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import logoSvg from "../assets/logo.svg";
import {
  firebaseAuth,
  firebaseConfigurationError,
  getFirebaseAuthErrorMessage,
} from "../firebase";

/**
 * Logotipo oficial de Google en SVG según las guías de identidad de marca.
 */
function GoogleIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

/**
 * Modal de Autenticación compacto y estilizado (Origin UI)
 * Diseñado con proporciones reducidas, paddings ajustados y tipografía precisa.
 */
export default function AuthModal({
  isOpen,
  onClose,
  initialMode = "signin",
  onLoginSuccess,
  onAuthWarning,
}) {
  const [mode, setMode] = useState(initialMode); // "signin" | "signup"
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const modalRef = useRef(null);
  const firstInputRef = useRef(null);

  // Sincronizar el modo inicial cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage("");
      setInfoMessage("");
      setShowPassword(false);
      document.body.style.overflow = "hidden";
      setTimeout(() => firstInputRef.current?.focus(), 80);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, initialMode]);

  // Cerrar al presionar Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    if (mode === "signup" && !acceptTerms) {
      setErrorMessage("Debes aceptar los términos y la política de privacidad.");
      return;
    }
    if (!firebaseAuth) {
      setErrorMessage(firebaseConfigurationError);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setInfoMessage("");
    try {
      const persistence =
        mode === "signin" && !rememberMe
          ? browserSessionPersistence
          : browserLocalPersistence;
      await setPersistence(firebaseAuth, persistence);

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(firebaseAuth, provider);
      onLoginSuccess?.(result.user);
      onClose();
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = fullName.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage("Escribe un correo electrónico válido.");
      return;
    }
    if (mode === "signup" && normalizedName.length < 2) {
      setErrorMessage("Escribe tu nombre completo (al menos 2 caracteres).");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (mode === "signup" && !acceptTerms) {
      setErrorMessage("Debes aceptar los términos y la política de privacidad.");
      return;
    }
    if (!firebaseAuth) {
      setErrorMessage(firebaseConfigurationError);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setInfoMessage("");
    try {
      if (mode === "signin") {
        await setPersistence(
          firebaseAuth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        const result = await signInWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          password
        );
        onLoginSuccess?.(result.user);
      } else {
        await setPersistence(firebaseAuth, browserLocalPersistence);
        const result = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          password
        );
        try {
          await updateProfile(result.user, { displayName: normalizedName });
          await result.user.getIdToken(true);
        } catch {
          onAuthWarning?.(
            "La cuenta se creó, pero no se pudo guardar el nombre del perfil. Podrás actualizarlo más tarde."
          );
        }
        onLoginSuccess?.(result.user, { displayName: normalizedName });
      }
      onClose();
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage("Escribe tu correo electrónico para enviarte el enlace de recuperación.");
      return;
    }
    if (!firebaseAuth) {
      setErrorMessage(firebaseConfigurationError);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setInfoMessage("");
    try {
      await sendPasswordResetEmail(firebaseAuth, normalizedEmail);
      setInfoMessage(
        "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña."
      );
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      {/* Telón de fondo (Backdrop) */}
      <div
        className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm modal-backdrop-animate"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Tarjeta del Modal compacta estilo Origin UI */}
      <div
        ref={modalRef}
        className="relative w-full max-w-[360px] bg-white rounded-2xl shadow-[0_16px_40px_-12px_rgba(35,27,24,0.18)] border border-stone-200/90 p-5 z-10 modal-content-animate"
      >
        {/* Botón cerrar compacto */}
        <button
          onClick={onClose}
          aria-label="Cerrar modal"
          className="absolute top-3.5 right-3.5 p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors focus:outline-none focus:ring-1 focus:ring-brand-terracotta/30"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Encabezado compacto */}
        <div className="flex flex-col items-center text-center mb-3.5">
          <img
            src={logoSvg}
            alt="Kalahari Logo"
            className="w-8 h-8 rounded-lg mb-2 shadow-sm"
          />
          <h2
            id="modal-title"
            className="headline-font text-lg font-semibold text-brand-charcoal leading-snug"
          >
            {mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
          </h2>
          <p className="text-[11.5px] text-brand-muted mt-0.5">
            {mode === "signin"
              ? "Accede a tu hogar en Kalahari Family"
              : "Comienza a organizar tu vida familiar"}
          </p>
        </div>

        {/* Pestañas segmentadas compactas (Origin UI) */}
        <div className="grid grid-cols-2 p-0.5 bg-stone-100 rounded-xl mb-3.5 select-none">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setErrorMessage("");
              setInfoMessage("");
            }}
            className={`py-1.5 text-[11.5px] font-semibold rounded-lg transition-all duration-150 ${
              mode === "signin"
                ? "bg-white text-brand-charcoal shadow-xs"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMessage("");
              setInfoMessage("");
            }}
            className={`py-1.5 text-[11.5px] font-semibold rounded-lg transition-all duration-150 ${
              mode === "signup"
                ? "bg-white text-brand-charcoal shadow-xs"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            Registrarse
          </button>
        </div>

        {errorMessage && (
          <p role="alert" className="mb-3 rounded-lg bg-[#FDECEA] px-3 py-2 text-[11px] leading-4 text-[#A72E27]">
            {errorMessage}
          </p>
        )}
        {infoMessage && (
          <p role="status" className="mb-3 rounded-lg bg-[#EAF5ED] px-3 py-2 text-[11px] leading-4 text-[#21683D]">
            {infoMessage}
          </p>
        )}

            {/* Botón Google compacto */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              aria-busy={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-terracotta/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <GoogleIcon className="w-3.5 h-3.5 flex-shrink-0" />
              <span>
                {mode === "signin" ? "Continuar con Google" : "Registrarse con Google"}
              </span>
            </button>

            {/* Separador compacto */}
            <div className="relative my-3 text-center">
              <div
                className="absolute inset-0 flex items-center"
                aria-hidden="true"
              >
                <div className="w-full border-t border-stone-200" />
              </div>
              <span className="relative z-10 bg-white px-2.5 text-stone-400 font-medium tracking-wider uppercase text-[10px]">
                o con correo
              </span>
            </div>

            {/* Formulario compacto */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
              {/* Campo Nombre Completo (solo en registro) */}
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                  >
                    Nombre completo
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 pointer-events-none" />
                    <input
                      id="fullName"
                      ref={firstInputRef}
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrorMessage("");
                      }}
                      placeholder="Ana Morales"
                      className="w-full pl-8 pr-3 py-1.5 bg-stone-50/70 border border-stone-200 rounded-lg text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-brand-terracotta focus:ring-2 focus:ring-brand-terracotta/20 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Campo Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-[11px] font-semibold text-stone-700 mb-1"
                >
                  Correo electrónico
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 pointer-events-none" />
                  <input
                    id="email"
                    ref={mode === "signin" ? firstInputRef : null}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMessage("");
                      setInfoMessage("");
                    }}
                    placeholder="familia@ejemplo.com"
                    className="w-full pl-8 pr-3 py-1.5 bg-stone-50/70 border border-stone-200 rounded-lg text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-brand-terracotta focus:ring-2 focus:ring-brand-terracotta/20 transition-all"
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="password"
                    className="block text-[11px] font-semibold text-stone-700"
                  >
                    Contraseña
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handlePasswordReset}
                      className="text-[10.5px] font-medium text-brand-accent hover:text-brand-terracotta transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    minLength={6}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="••••••••••••"
                    className="w-full pl-8 pr-8 py-1.5 bg-stone-50/70 border border-stone-200 rounded-lg text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-brand-terracotta focus:ring-2 focus:ring-brand-terracotta/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 p-1 text-stone-400 hover:text-stone-700 transition-colors focus:outline-none"
                    aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Opciones: Recordarme o Términos */}
              {mode === "signin" ? (
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-stone-300 text-brand-terracotta focus:ring-brand-terracotta/30"
                    />
                    <span className="text-[11px] text-stone-600">
                      Recordar sesión
                    </span>
                  </label>
                </div>
              ) : (
                <div className="pt-0.5">
                  <label className="flex items-start gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      required
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="w-3.5 h-3.5 mt-0.5 rounded border-stone-300 text-brand-terracotta focus:ring-brand-terracotta/30"
                    />
                    <span className="text-[10.5px] text-stone-600 leading-tight">
                      Acepto los{" "}
                      <a href="#terms" className="underline hover:text-stone-900">
                        términos
                      </a>{" "}
                      y la{" "}
                      <a href="#privacy" className="underline hover:text-stone-900">
                        privacidad
                      </a>
                      .
                    </span>
                  </label>
                </div>
              )}

              {/* Botón Submit compacto */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-brand-terracotta hover:bg-brand-terracotta-hover text-white text-xs font-semibold shadow-xs transition-all duration-150 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand-terracotta/30 disabled:opacity-60 mt-1"
              >
                {isLoading ? (
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Alternar modo compacto */}
            <div className="mt-3 text-center text-[11px] text-stone-500">
              {mode === "signin" ? (
                <p>
                  ¿No tienes cuenta?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setErrorMessage("");
                      setInfoMessage("");
                    }}
                    className="font-semibold text-brand-terracotta hover:underline"
                  >
                    Regístrate
                  </button>
                </p>
              ) : (
                <p>
                  ¿Ya tienes cuenta?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setErrorMessage("");
                      setInfoMessage("");
                    }}
                    className="font-semibold text-brand-terracotta hover:underline"
                  >
                    Inicia sesión
                  </button>
                </p>
              )}
            </div>
      </div>
    </div>
  );
}
