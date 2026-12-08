import React from "react";

/**
 * Tarjeta horizontal de estado (icono sólido, métrica principal y badge).
 */
export default function StatusStatCard({
  label,
  count,
  badge,
  icon: Icon,
  iconBoxClass = "bg-[#A35232] text-white",
  active,
  onClick,
  compact = false,
}) {
  const isSelected = active === true;
  const CardElement = onClick ? "button" : "article";
  const interactionProps = onClick
    ? {
        type: "button",
        onClick,
        "aria-pressed": typeof active === "boolean" ? active : undefined,
      }
    : {};
  const paddingClass = compact ? "px-3 py-2" : "px-4 py-3.5";
  const gapClass = compact ? "gap-2" : "gap-3";

  return (
    <CardElement
      {...interactionProps}
      className={`w-full bg-white ${compact ? "rounded-xl" : "rounded-2xl"} ${paddingClass} flex items-center justify-between ${gapClass} text-left transition-all duration-200 group ${
        isSelected ? "relative z-10 scale-105" : ""
      } border ${
        isSelected
          ? "border-[#A35232] ring-1 ring-[#A35232]/20 shadow-[0_2px_12px_rgba(163,82,50,0.08)]"
          : "border-[#EAE5DF]/90 shadow-[0_2px_10px_rgba(35,27,24,0.03)] hover:border-[#D5CCC2] hover:shadow-sm"
      }`}
    >
      {compact ? (
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg shadow-sm ${iconBoxClass}`}>
            {Icon && <Icon className="h-3.5 w-3.5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[10px] font-medium leading-3 text-[#78716C] group-hover:text-[#231B18]">
              {label}
            </p>
            <div className="mt-1 flex items-center justify-between gap-1">
              <p className="text-[17px] font-bold leading-none tracking-tight text-[#1C1917]">{count}</p>
              {badge && (
                <span className="flex-shrink-0 rounded-full bg-[#1C1917] px-1.5 py-0.5 text-[8px] font-semibold text-white">
                  {badge}
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${iconBoxClass}`}>
            {Icon && <Icon className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#78716C] truncate group-hover:text-[#231B18] transition-colors">
              {label}
            </p>
            <p className="text-[21px] font-bold text-[#1C1917] leading-tight tracking-tight mt-0.5">
              {count}
            </p>
          </div>
        </div>

        {badge && (
          <span className="px-2 py-0.5 rounded-full bg-[#1C1917] text-white text-[9.5px] font-semibold flex-shrink-0 self-end">
            {badge}
          </span>
        )}
        </>
      )}
    </CardElement>
  );
}
