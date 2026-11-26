import React from "react";
import { Construction } from "lucide-react";

/**
 * Vista placeholder para secciones aún no implementadas.
 */
export default function PlaceholderView({ title, icon: Icon, description, onOpenMobileSidebar }) {
  return (
    <main className="flex-1 w-full px-6 sm:px-8 lg:px-10 py-6 sm:py-8">
      <div className="mb-6 pb-5 border-b border-[#E8E3DD]">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 rounded-xl bg-[#F5E8DF] border border-[#DDD5CA] flex items-center justify-center">
              <Icon className="w-4 h-4 text-[#8B4522]" />
            </div>
          )}
          <div>
            <h1 className="headline-font text-[22px] font-medium text-[#1C1917] tracking-tight">
              {title}
            </h1>
            {description && (
              <p className="text-[13px] text-[#78716C] mt-0.5">{description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Estado: Próximamente */}
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F5EFE7] border border-[#E8E3DD] flex items-center justify-center mb-4">
          <Construction className="w-7 h-7 text-[#8B4522] opacity-60" />
        </div>
        <h3 className="text-base font-semibold text-[#1C1917] mb-1">
          Coming soon
        </h3>
        <p className="text-sm text-[#78716C] max-w-xs leading-relaxed">
          Esta sección está en desarrollo. Estará disponible en una próxima versión de Kalahari Family.
        </p>
      </div>
    </main>
  );
}
