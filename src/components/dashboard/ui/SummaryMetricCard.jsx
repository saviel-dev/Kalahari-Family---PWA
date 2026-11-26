import React from "react";

export default function SummaryMetricCard({
  label,
  value,
  icon: Icon,
  color = "text-[#A35232]",
  note,
  active = false,
  onClick,
}) {
  const isTextValue = typeof value === "string" && value.length > 4;
  const cardClass = `w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
    active
      ? "border-[#A35232] bg-[#FAF7F3]"
      : `border-[#E5DFD7] bg-white ${onClick ? "hover:border-[#C8BFB5]" : ""}`
  }`;
  const content = (
    <>
      <div className="flex items-center justify-between gap-1.5">
        <span className="truncate text-[11px] font-medium text-[#6E655E]">{label}</span>
        {Icon && <Icon className={`h-3.5 w-3.5 flex-shrink-0 ${color}`} />}
      </div>
      <p className={`headline-font mt-2 leading-none ${isTextValue ? "text-sm font-semibold" : "text-2xl font-semibold"} ${color}`}>
        {value}
      </p>
      {note && <p className="mt-1 text-[10px] leading-4 text-[#81756D]">{note}</p>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={cardClass}>
        {content}
      </button>
    );
  }

  return <article className={cardClass}>{content}</article>;
}
