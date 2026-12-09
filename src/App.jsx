import React, { useState, useEffect, useRef } from "react";
import { createTimeline, stagger } from "animejs";
import { onAuthStateChanged, signOut } from "firebase/auth";
import logoSvg from "./assets/logo.svg";
import AuthModal from "./components/AuthModal.jsx";
import HeroCollage from "./components/HeroCollage.jsx";
import HouseholdSetup from "./components/HouseholdSetup.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";
import { firebaseAuth, getFirebaseAuthErrorMessage } from "./firebase";
import {
  configurePhase1IdentityTokenProvider,
  phase1Api,
} from "./services/phase1Api";
import {
  clearIdleSessionActivity,
  getIdleSessionStorageKey,
  isIdleSessionExpired,
  readIdleSessionLastActivity,
  startIdleSessionMonitor,
} from "./services/idleSession";

configurePhase1IdentityTokenProvider(async () => {
  const activeUser = firebaseAuth?.currentUser;
  return activeUser ? activeUser.getIdToken() : "";
});

function mapFirebaseUser(firebaseUser, apiUser) {
  const email = firebaseUser.email || "";
  const name = firebaseUser.displayName || email.split("@")[0] || "Usuario";
  const avatar = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
  const roleMap = {
    system_owner: "admin",
    household_admin: "admin",
    finance_admin: "finance",
    department_leader: "agriculture",
    household_member: "family",
    viewer: "viewer",
  };

  return {
    id: firebaseUser.uid,
    name,
    email,
    role: roleMap[apiUser?.roleCode] || "family",
    apiRoleCode: apiUser?.roleCode || "household_member",
    permissions: apiUser?.permissions || [],
    avatar,
  };
}

function Logotipo() {
  return (
    <a
      aria-label="Kalahari Family Home"
      className="inline-flex items-center gap-3 group select-none"
      href="#"
    >
      {/* Icono oficial Kalahari Family importado de assets */}
      <img
        src={logoSvg}
        alt="Kalahari Family Logo"
        width="36"
        height="36"
        className="anim-enter anim-logo-badge w-9 h-9 rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-[1.02]"
      />

      <span className="anim-enter anim-logo-text font-serif text-[20px] font-semibold text-brand-charcoal tracking-tight">
        Kalahari Family
      </span>
    </a>
  );
}

function Encabezado({ onOpenAuth }) {
  return (
    <header
      className="relative z-10 w-full pt-4 sm:pt-6 pb-2 px-6 sm:px-12 md:px-16 lg:px-24"
      data-purpose="header-navigation"
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <Logotipo />

        <div data-purpose="auth-action">
          <button
            type="button"
            onClick={() => onOpenAuth("signin")}
            className="anim-enter anim-auth-action inline-block bg-white text-stone-800 text-[13px] font-medium px-4 py-1.5 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-stone-200/60 hover:bg-stone-50 hover:border-stone-300 transition-all duration-150 cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </header>
  );
}

function PresentacionPrincipal({ onOpenAuth }) {
  return (
    <main
      className="relative z-10 flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 py-4 sm:py-6 overflow-x-clip"
      data-purpose="hero-content"
    >
      <div className="max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[1.02fr_1fr] items-center gap-10 lg:gap-12">
        <div className="max-w-[560px]">
          <p className="anim-enter anim-hero-eyebrow text-[11px] sm:text-[11.5px] font-semibold tracking-[0.16em] uppercase text-brand-accent mb-2.5 sm:mb-3 select-none">
            Your household, working as one
          </p>

          <h1 className="anim-enter anim-hero-title headline-font text-[38px] sm:text-[48px] md:text-[56px] lg:text-[62px] leading-[1.05] font-medium text-brand-charcoal mb-3.5 sm:mb-4">
            A calmer way to run family&nbsp;life.
          </h1>

          <p className="anim-enter anim-hero-desc text-[14.5px] sm:text-[16px] leading-[1.45] text-brand-muted max-w-[460px] mb-5 sm:mb-6 font-normal">
            Bring people, places, tasks, events, and everyday requests into one
            trusted home—guided by Kalahari Coach.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="anim-enter anim-cta-btn inline-flex items-center justify-center bg-brand-terracotta hover:bg-brand-terracotta-hover text-white text-[13.5px] sm:text-[14px] font-semibold px-5 py-2.5 rounded-xl shadow-[0_2px_4px_rgba(158,83,56,0.18)] transition-all duration-150 active:scale-[0.99] cursor-pointer"
            >
              Create your household
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("signin")}
              className="anim-enter anim-cta-btn inline-flex items-center justify-center bg-white text-stone-800 text-[13.5px] sm:text-[14px] font-medium px-5 py-2.5 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] border border-stone-200/80 hover:bg-stone-50 hover:border-stone-300 transition-all duration-150 cursor-pointer"
            >
              Welcome back
            </button>
          </div>
        </div>

        <HeroCollage />
      </div>
    </main>
  );
}

function PieDePagina() {
  return (
    <footer
      className="relative z-10 w-full pb-3 sm:pb-4 pt-1 px-6 sm:px-12 md:px-16 lg:px-24"
      data-purpose="site-footer"
    >
      <div className="max-w-[1400px] mx-auto">
        <p className="anim-enter anim-footer text-[12px] text-brand-micro font-normal tracking-normal select-none">
          Private by design. Accountable by default.
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentOrganization, setCurrentOrganization] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin");
  const idleMonitorRef = useRef(null);
  const idleUserIdRef = useRef("");

  useEffect(() => {
    const handleBackendError = (event) => {
      const message = event.detail?.message;
      if (typeof message === "string" && message.trim()) {
        setAuthNotice(message);
      }
    };

    window.addEventListener("kalahari:backend-error", handleBackendError);
    return () =>
      window.removeEventListener("kalahari:backend-error", handleBackendError);
  }, []);

  useEffect(() => {
    if (!firebaseAuth) {
      setAuthReady(true);
      return undefined;
    }

    let active = true;
    let authChangeId = 0;
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (firebaseUser) => {
        const currentChangeId = ++authChangeId;
        if (!firebaseUser) {
          idleMonitorRef.current?.();
          idleMonitorRef.current = null;
          if (idleUserIdRef.current) {
            clearIdleSessionActivity(
              window.localStorage,
              idleUserIdRef.current
            );
            idleUserIdRef.current = "";
          }
          setCurrentUser(null);
          setCurrentOrganization(null);
          setAuthReady(true);
          return;
        }

        const lastActivityAt = readIdleSessionLastActivity(
          window.localStorage,
          firebaseUser.uid
        );
        if (
          lastActivityAt !== null &&
          isIdleSessionExpired(lastActivityAt)
        ) {
          clearIdleSessionActivity(window.localStorage, firebaseUser.uid);
          setCurrentUser(null);
          setCurrentOrganization(null);
          setAuthNotice(
            "Tu sesión se cerró por una hora de inactividad. Inicia sesión de nuevo."
          );
          setAuthReady(true);
          void signOut(firebaseAuth).catch((error) => {
            setAuthNotice(getFirebaseAuthErrorMessage(error));
          });
          return;
        }

        if (idleUserIdRef.current !== firebaseUser.uid) {
          idleMonitorRef.current?.();
          idleUserIdRef.current = firebaseUser.uid;
          idleMonitorRef.current = startIdleSessionMonitor({
            userId: firebaseUser.uid,
            onIdle: async () => {
              idleUserIdRef.current = "";
              setAuthNotice(
                "Tu sesión se cerró por una hora de inactividad. Inicia sesión de nuevo."
              );
              try {
                await signOut(firebaseAuth);
              } catch (error) {
                setAuthNotice(getFirebaseAuthErrorMessage(error));
              }
            },
          });
        }

        setAuthReady(false);
        void phase1Api
          .bootstrap({
            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0],
            locale: "es",
          })
          .then(({ user: apiUser, organization }) => {
            if (!active || currentChangeId !== authChangeId) return;
            setCurrentUser(mapFirebaseUser(firebaseUser, apiUser));
            setCurrentOrganization(organization);
            setAuthNotice("");
          })
          .catch((error) => {
            if (!active || currentChangeId !== authChangeId) return;
            setCurrentUser(null);
            setCurrentOrganization(null);
            setAuthNotice(
              error?.message ||
                "No se pudo validar la sesión con la API de Kalahari. Comprueba que el servidor esté disponible."
            );
          })
          .finally(() => {
            if (active && currentChangeId === authChangeId) setAuthReady(true);
          });
      },
      (error) => {
        setAuthNotice(getFirebaseAuthErrorMessage(error));
        setAuthReady(true);
      }
    );

    return () => {
      active = false;
      authChangeId += 1;
      idleMonitorRef.current?.();
      idleMonitorRef.current = null;
      unsubscribe();
    };
  }, []);

  const handleOpenAuth = (mode = "signin") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleLoginSuccess = async (firebaseUser, meta = {}) => {
    setAuthNotice("");
    setIsAuthOpen(false);
    if (firebaseUser && meta?.displayName) {
      try {
        const { user: apiUser, organization } = await phase1Api.bootstrap({
          displayName: meta.displayName,
          locale: "es",
        });
        setCurrentUser(
          mapFirebaseUser(
            { ...firebaseUser, displayName: meta.displayName },
            apiUser
          )
        );
        setCurrentOrganization(organization);
      } catch {
        // onAuthStateChanged también sincroniza la sesión
      }
    }
  };

  const handleLogout = async () => {
    if (!firebaseAuth) {
      setAuthNotice("No se pudo cerrar la sesión porque Firebase no está configurado.");
      return;
    }

    try {
      await phase1Api.logout();
    } catch (error) {
      setAuthNotice(error?.message || "No se pudo cerrar la sesión de la API.");
    }

    try {
      if (currentUser?.id) {
        clearIdleSessionActivity(window.localStorage, currentUser.id);
      }
      await signOut(firebaseAuth);
    } catch (error) {
      setAuthNotice(getFirebaseAuthErrorMessage(error));
    }
  };

  const handleHouseholdSetupComplete = async (setup) => {
    const { organization } = await phase1Api.updateOrganization(setup);
    setCurrentOrganization(organization);
  };

  useEffect(() => {
    if (!authReady || currentUser) return;

    // Respetar preferencias de reducción de movimiento por accesibilidad
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    // Línea de tiempo de entrada con Anime.js para la landing page
    const tl = createTimeline({
      defaults: {
        ease: "outCubic",
        duration: 800,
      },
      onComplete: () => {
        // Limpiar estilos inline de transform para preservar las transiciones hover/active y flotación CSS
        const interactiveElements = document.querySelectorAll(
          ".anim-cta-btn, .anim-logo-badge, .anim-auth-action, .anim-hero-card, .anim-hero-sticky"
        );
        interactiveElements.forEach((el) => {
          el.style.transform = "";
        });
      },
    });

    tl.add(
      ".ambient-bg",
      {
        opacity: [0, 1],
        duration: 1200,
        ease: "outSine",
      },
      0
    )
      .add(
        ".anim-logo-badge",
        {
          opacity: [0, 1],
          scale: [0.75, 1],
          rotate: [-6, 0],
          duration: 700,
          ease: "outBack",
        },
        50
      )
      .add(
        ".anim-logo-text",
        {
          opacity: [0, 1],
          translateX: [-16, 0],
          duration: 750,
        },
        120
      )
      .add(
        ".anim-auth-action",
        {
          opacity: [0, 1],
          translateY: [-16, 0],
          duration: 700,
        },
        150
      )
      .add(
        ".anim-hero-eyebrow",
        {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 750,
        },
        220
      )
      .add(
        ".anim-hero-title",
        {
          opacity: [0, 1],
          translateY: [32, 0],
          duration: 950,
          ease: "outCubic",
        },
        320
      )
      .add(
        ".anim-hero-desc",
        {
          opacity: [0, 1],
          translateY: [22, 0],
          duration: 850,
        },
        460
      )
      .add(
        ".anim-cta-btn",
        {
          opacity: [0, 1],
          translateY: [20, 0],
          scale: [0.95, 1],
          duration: 700,
          delay: stagger(120),
          ease: "outBack",
        },
        580
      )
      .add(
        ".anim-hero-photo",
        {
          opacity: [0, 1],
          scale: [0.92, 1],
          translateY: [18, 0],
          duration: 900,
          ease: "outCubic",
        },
        280
      )
      .add(
        ".anim-hero-sticky",
        {
          opacity: [0, 1],
          scale: [0.82, 1],
          translateY: [14, 0],
          duration: 650,
          delay: stagger(100),
          ease: "outBack",
        },
        480
      )
      .add(
        ".anim-hero-card",
        {
          opacity: [0, 1],
          translateY: [24, 0],
          scale: [0.95, 1],
          duration: 750,
          delay: stagger(130),
          ease: "outCubic",
        },
        540
      )
      .add(
        ".anim-footer",
        {
          opacity: [0, 1],
          translateY: [12, 0],
          duration: 750,
        },
        720
      );

    return () => {
      tl.revert();
    };
  }, [currentUser, authReady]);

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EE] text-sm text-[#81756D]">
        Verificando sesión...
      </main>
    );
  }

  if (currentUser && currentOrganization && !currentOrganization.setupCompleted) {
    return (
      <HouseholdSetup
        initialName={currentOrganization.name}
        initialTimezone={currentOrganization.timezone}
        initialCurrency={currentOrganization.defaultCurrency}
        onComplete={handleHouseholdSetupComplete}
      />
    );
  }

  // Si el usuario está autenticado, renderizar el Dashboard
  if (currentUser) {
    return (
      <>
        <Dashboard user={currentUser} onLogout={handleLogout} />
        {authNotice && (
          <div
            role="status"
            className="fixed right-4 top-4 z-[60] flex max-w-md items-start gap-3 rounded-lg border border-[#E8E0D8] bg-white px-4 py-3 text-xs text-[#514740]"
          >
            <p className="flex-1">{authNotice}</p>
            <button
              type="button"
              onClick={() => setAuthNotice("")}
              className="font-semibold text-[#A95032] hover:underline"
            >
              Cerrar
            </button>
          </div>
        )}
      </>
    );
  }

  // De lo contrario, renderizar la Landing Page
  return (
    <>
      {/* Fondo ambiental decorativo de la versión original. */}
      <div aria-hidden="true" className="ambient-bg" />
      <Encabezado onOpenAuth={handleOpenAuth} />
      <PresentacionPrincipal onOpenAuth={handleOpenAuth} />
      <PieDePagina />

      {/* Modal interactivo de Inicio de Sesión y Registro (Origin UI) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
        onAuthWarning={setAuthNotice}
      />
      {authNotice && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-lg rounded-lg border border-[#F0C4C1] bg-white px-4 py-3 text-xs text-[#A72E27]"
        >
          {authNotice}
        </div>
      )}
    </>
  );
}
