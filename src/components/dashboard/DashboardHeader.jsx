import React, { useState } from "react";
import { Bell, Sparkles, LogOut, ChevronDown, Check, Menu } from "lucide-react";
import { ROLES } from "../../data/dashboardData";

export default function DashboardHeader({
  user,
  onRoleChange,
  onLogout,
  onOpenCoach,
  onOpenMobileSidebar,
  activeNavTitle = "Dashboard",
  notificationsCount = 3,
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Formato de fecha actual
  const todayFormatted = new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const currentRole = ROLES.find((r) => r.id === user.role) || ROLES[0];

  return (
    <header className="sticky top-0 z-20 w-full bg-white border-b border-slate-200 h-14 flex items-center justify-between px-3 sm:px-6">
      {/* Izquierda: Botón móvil + Título / Saludo */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 text-xs sm:text-sm tracking-tight">
            {activeNavTitle}
          </span>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <span className="text-[11px] text-slate-500 capitalize hidden sm:inline">
            {todayFormatted}
          </span>
        </div>
      </div>

      {/* Derecha: Acciones, Notificaciones y Perfil */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Botón rápido Kalahari Coach */}
        <button
          onClick={onOpenCoach}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
          title="Abrir asistente de IA"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span className="hidden sm:inline">Kalahari Coach</span>
        </button>

        {/* Notificaciones */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            aria-label="Ver notificaciones"
          >
            <Bell className="w-4 h-4" />
            {notificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 p-3 z-40 text-xs">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 font-semibold text-slate-900">
                <span>Notificaciones recientes</span>
                <span className="text-[10px] text-blue-600 font-normal">3 nuevas</span>
              </div>
              <div className="space-y-2">
                <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                  <p className="font-medium text-slate-800">Nueva solicitud de fondos</p>
                  <p className="text-[11px] text-slate-500">Repuestos generador solar ($1,450.00)</p>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                  <p className="font-medium text-slate-800">Recordatorio médico</p>
                  <p className="text-[11px] text-slate-500">Visita pediátrica programada para el jueves</p>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                  <p className="font-medium text-slate-800">Alerta de infraestructura</p>
                  <p className="text-[11px] text-slate-500">Fallo sensor pozo de agua #2</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-slate-200 hidden sm:block" />

        {/* Perfil & Switcher de Roles */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1 pl-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-semibold">
              {user.avatar || "CM"}
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight">
                {user.name}
              </p>
              <p className="text-[10px] text-slate-500 leading-none">
                {currentRole.label}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-40 text-xs">
              <div className="px-2.5 py-1.5 border-b border-slate-100 mb-1.5">
                <p className="font-semibold text-slate-900">{user.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
              </div>

              <div className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Cambiar Rol de Vista
              </div>

              <div className="space-y-0.5 mb-1.5">
                {ROLES.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => {
                      onRoleChange(role.id);
                      setShowProfileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                      user.role === role.id
                        ? "bg-slate-100 text-slate-900 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{role.label}</span>
                    {user.role === role.id && (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
