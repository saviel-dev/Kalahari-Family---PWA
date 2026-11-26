import React, { useState, useEffect } from "react";
import { createTimeline, stagger } from "animejs";
import logoSvg from "./assets/logo.svg";
import AuthModal from "./components/AuthModal.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";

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
      className="relative z-10 flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 py-3 sm:py-5"
      data-purpose="hero-content"
    >
      <div className="max-w-[1400px] w-full mx-auto">
        <div className="max-w-[660px]">
          <p className="anim-enter anim-hero-eyebrow text-[11px] sm:text-[11.5px] font-semibold tracking-[0.16em] uppercase text-brand-accent mb-2.5 sm:mb-3 select-none">
            Your household, working as one
          </p>

          <h1 className="anim-enter anim-hero-title headline-font text-[36px] sm:text-[46px] md:text-[54px] lg:text-[60px] leading-[1.05] font-medium text-brand-charcoal mb-3.5 sm:mb-4">
            A calmer way to run family&nbsp;life.
          </h1>

          <p className="anim-enter anim-hero-desc text-[14.5px] sm:text-[16px] leading-[1.4] text-brand-muted max-w-[490px] mb-5 sm:mb-6 font-normal">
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
  const [currentUser, setCurrentUser] = useState(() => {
    // Restaurar sesión previa si existe
    try {
      const saved = localStorage.getItem("kalahari_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin");

  const handleOpenAuth = (mode = "signin") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    setIsAuthOpen(false);
    try {
      localStorage.setItem("kalahari_user", JSON.stringify(userData));
    } catch {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem("kalahari_user");
    } catch {}
  };

  useEffect(() => {
    if (currentUser) return;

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
        // Limpiar estilos inline de transform para preservar las transiciones hover/active de Tailwind
        const interactiveElements = document.querySelectorAll(
          ".anim-cta-btn, .anim-logo-badge, .anim-auth-action"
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
  }, [currentUser]);

  // Si el usuario está autenticado, renderizar el Dashboard
  if (currentUser) {
    return <Dashboard user={currentUser} onLogout={handleLogout} />;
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
      />
    </>
  );
}
