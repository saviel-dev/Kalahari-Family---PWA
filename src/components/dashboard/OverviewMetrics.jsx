import React from "react";
import { CheckSquare, Calendar, ShieldAlert, AlertCircle } from "lucide-react";

export default function OverviewMetrics({ metrics, activeFilter, onSelectFilter }) {
  const cards = [
    {
      id: "tasks",
      label: "Tareas pendientes",
      count: metrics.pendingTasks,
      icon: CheckSquare,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      activeBg: "border-blue-600 bg-blue-50/50",
    },
    {
      id: "events",
      label: "Próximos eventos",
      count: metrics.upcomingEvents,
      icon: Calendar,
      color: "text-indigo-600 bg-indigo-50 border-indigo-200",
      activeBg: "border-indigo-600 bg-indigo-50/50",
    },
    {
      id: "approvals",
      label: "Por aprobar",
      count: metrics.pendingApprovals,
      icon: ShieldAlert,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      activeBg: "border-amber-600 bg-amber-50/50",
      hideForRole: metrics.role === "family",
    },
    {
      id: "issues",
      label: "Asuntos críticos",
      count: metrics.criticalIssues,
      icon: AlertCircle,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      activeBg: "border-rose-600 bg-rose-50/50",
    },
  ].filter((c) => !c.hideForRole);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectFilter(isSelected ? "all" : card.id)}
            className={`flex items-center gap-2.5 p-2.5 sm:p-3 rounded-xl border bg-white text-left transition-all hover:border-slate-300 shadow-2xs ${
              isSelected ? card.activeBg : "border-slate-200"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${card.color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-base sm:text-lg font-bold text-slate-900 leading-none block">
                {card.count}
              </span>
              <span className="text-[11px] font-medium text-slate-500 truncate block mt-0.5">
                {card.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
