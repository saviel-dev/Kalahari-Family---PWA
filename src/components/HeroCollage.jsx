import React, { useState } from "react";
import { Check } from "lucide-react";
import heroFamilyImg from "../assets/hero-family.jpg";

const INITIAL_TASKS = [
  { id: "plants", label: "Water the plants", done: true },
  { id: "groceries", label: "Grocery shopping", done: true },
  { id: "dinner", label: "Cook dinner", done: false },
];

const CALENDAR_DAYS = [
  {
    day: "M",
    slot: 0,
    bg: "bg-[#DCECD4]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <ellipse
          cx="12"
          cy="12"
          rx="8"
          ry="5"
          transform="rotate(-32 12 12)"
          fill="#9E6240"
          stroke="#2E241F"
          strokeWidth="1.4"
        />
        <path d="M9.5 10.5l5 3M11 9.5l-1 2M13 11l-1 2" stroke="#FAF6F0" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    day: "T",
    slot: 1,
    bg: "bg-[#F8E9BA]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <path d="M5 16h14M7 16a5 5 0 0 1 10 0" fill="#E3AD42" stroke="#2E241F" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="12" cy="9.5" r="1.3" fill="#2E241F" />
        <path d="M4 17.5h16" stroke="#2E241F" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    day: "W",
    slot: 0,
    bg: "bg-[#DCE8F8]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="5.5" fill="#FBF8F3" stroke="#2E241F" strokeWidth="1.3" />
        <path d="M5 7v10M4 7v3.5a1 1 0 0 0 2 0V7M19 7v10m0-10c1.2 1 1.2 3.5 0 4.5" stroke="#2E241F" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    day: "Th",
    slot: 0,
    bg: "bg-[#FADFD4]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <path d="M6.5 11h8.5v4.5a3 3 0 0 1-3 3H9.5a3 3 0 0 1-3-3V11Z" fill="#C97349" stroke="#2E241F" strokeWidth="1.3" />
        <path d="M15 12h1.5a2 2 0 0 1 0 4H15" stroke="#2E241F" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M9 8.5c0-.8.7-1.1.7-1.9M12 8.5c0-.8.7-1.1.7-1.9" stroke="#2E241F" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    day: "F",
    slot: 2,
    bg: "bg-[#D2EFEA]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <rect x="5" y="6.5" width="14" height="12" rx="2.5" fill="#FBF8F3" stroke="#2E241F" strokeWidth="1.3" />
        <path d="M5 10.5h14M9 5v3M15 5v3" stroke="#2E241F" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M9.5 14.5l1.7 1.7 3.3-3.4" stroke="#2F6F4E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    day: "S",
    slot: 1,
    bg: "bg-[#E7DCF4]",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <circle cx="8.5" cy="10" r="2.2" fill="#D59A78" stroke="#2E241F" strokeWidth="1.2" />
        <circle cx="15.5" cy="10" r="2.2" fill="#B97B59" stroke="#2E241F" strokeWidth="1.2" />
        <circle cx="12" cy="11.2" r="1.9" fill="#E6B89C" stroke="#2E241F" strokeWidth="1.2" />
        <path d="M5.5 17c.5-2 2-3 3.8-3s3.2 1 3.7 3M11.5 17c.4-1.8 1.8-2.8 3.5-2.8 1.7 0 3 1 3.5 2.8" stroke="#2E241F" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function HeroCollage() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  return (
    <div
      className="relative w-full max-w-[540px] mx-auto lg:ml-auto lg:mr-0 pt-5 pb-10 sm:pt-6 sm:pb-12 select-none"
      aria-label="Vista ilustrativa de organización familiar en Kalahari"
    >
      {/* Contenedor orgánico principal con foto familiar */}
      <div className="anim-enter anim-hero-photo relative mx-auto w-[86%] sm:w-[82%] aspect-[1.18/1] hero-organic-blob overflow-hidden shadow-[0_24px_50px_-20px_rgba(35,27,24,0.22)] ring-1 ring-stone-900/5 bg-[#EAE0D5]">
        <img
          src={heroFamilyImg}
          alt="Familia sonriendo junta en casa"
          className="w-full h-full object-cover object-[center_22%] scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#3D2B1F]/12 via-transparent to-[#FFF7EC]/15"
          aria-hidden="true"
        />
      </div>

      {/* Nota adhesiva superior izquierda (Casa) */}
      <div
        className="anim-enter anim-hero-sticky hero-float-sticky-left absolute top-4 sm:top-6 left-[4%] sm:left-[6%] z-20 w-[64px] h-[64px] sm:w-[74px] sm:h-[74px] rounded-[4px] bg-[#FBF1D4] shadow-[0_14px_26px_-8px_rgba(35,27,24,0.24)] border border-[#EFE2B9] -rotate-2 flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#C9A875] shadow-xs" />
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-10 sm:h-10" fill="none">
          <path d="M9 19L20 10l11 9" stroke="#2D231E" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 12v3.5" stroke="#2D231E" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M12 18.5V30h16V18.5" fill="#FFFDF8" stroke="#2D231E" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="17.5" y="22.5" width="5" height="7.5" rx="0.8" fill="#C97349" stroke="#2D231E" strokeWidth="1.6" />
          <rect x="23.5" y="21.5" width="2.8" height="3" rx="0.5" fill="#DCE8F8" stroke="#2D231E" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Nota adhesiva derecha (Corazón) */}
      <div
        className="anim-enter anim-hero-sticky hero-float-sticky-right absolute top-[38%] right-[1%] sm:right-[2%] z-20 w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-[4px] bg-[#F9E6E0] shadow-[0_14px_26px_-8px_rgba(35,27,24,0.24)] border border-[#EED3CA] rotate-2 flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#D9A796] shadow-xs" />
        <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9" fill="none">
          <path
            d="M18 28.5s-9.5-5.7-9.5-12.5a5.4 5.4 0 0 1 9.5-3.4A5.4 5.4 0 0 1 27.5 16c0 6.8-9.5 12.5-9.5 12.5Z"
            fill="#C9644A"
            stroke="#2D231E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Nota adhesiva inferior verde salvia (Checklist) */}
      <div
        className="anim-enter anim-hero-sticky hero-float-sticky-bottom absolute bottom-0 sm:bottom-1 left-[47%] sm:left-[48%] z-40 w-[64px] h-[66px] sm:w-[70px] sm:h-[72px] rounded-[4px] rounded-br-[14px] bg-[#DCECC9] shadow-[0_16px_28px_-8px_rgba(35,27,24,0.25)] border border-[#CBE0B3] flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#BDD6A1] rounded-tl-[6px] rounded-br-[14px]" />
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <path d="M10 13l2 2 3.5-3.5" stroke="#2D231E" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 13.5h11" stroke="#2D231E" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="10.5" y="19.5" width="4.5" height="4.5" rx="1" stroke="#2D231E" strokeWidth="1.5" />
          <path d="M19 21.8h11" stroke="#2D231E" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="10.5" y="27" width="4.5" height="4.5" rx="1" stroke="#2D231E" strokeWidth="1.5" />
          <path d="M19 29.3h8.5" stroke="#2D231E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Tarjeta flotante izquierda: Calendario Familiar */}
      <div className="anim-enter anim-hero-card hero-float-card hero-float-a absolute left-0 bottom-6 sm:bottom-8 z-30 w-[56%] sm:w-[260px] px-3.5 py-3 sm:px-4 sm:py-3.5">
        <p className="text-[12px] sm:text-[13px] font-semibold text-[#231B18] tracking-tight mb-2.5">
          Calendario Familiar
        </p>
        <div className="grid grid-cols-6 gap-1 text-center">
          {CALENDAR_DAYS.map((col) => (
            <div
              key={col.day}
              className="flex flex-col items-center border-r last:border-r-0 border-stone-100/90 px-0.5"
            >
              <span className="text-[10px] font-medium text-[#78716C] mb-1.5">
                {col.day}
              </span>
              <div className="flex flex-col gap-1.5 w-full items-center">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${
                      col.slot === row ? col.bg : "bg-transparent"
                    }`}
                  >
                    {col.slot === row ? col.icon : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tarjeta flotante derecha: Daily Tasks */}
      <div className="anim-enter anim-hero-card hero-float-card hero-float-b absolute right-0 bottom-4 sm:bottom-6 z-30 w-[44%] sm:w-[196px] px-3.5 py-3 sm:px-4 sm:py-3.5">
        <p className="text-[12px] sm:text-[13px] font-semibold text-[#231B18] tracking-tight mb-2.5">
          Daily Tasks
        </p>
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="w-full flex items-center gap-2 text-left group cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-[5px] flex items-center justify-center flex-shrink-0 transition-colors ${
                    task.done
                      ? "bg-[#9E5338] border border-[#9E5338] text-white"
                      : "bg-white border border-stone-300 group-hover:border-[#9E5338]"
                  }`}
                >
                  {task.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
                <span
                  className={`text-[11px] sm:text-[11.5px] leading-tight transition-colors ${
                    task.done
                      ? "text-[#231B18] font-medium"
                      : "text-[#574E47] group-hover:text-[#231B18]"
                  }`}
                >
                  {task.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
