import React, { useState } from "react";
import { Inbox, Plus, CheckSquare, Calendar, Bot, Archive, Trash2 } from "lucide-react";
import { useI18n } from "../../../i18n/I18nContext";

export default function InboxView({
  items = [],
  canRead = true,
  canWrite = true,
  onCaptureItem,
  onConvertToTask,
  onConvertToEvent,
  onArchiveItem,
  onDeleteItem,
  onAskCoach,
}) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const openItems = items.filter((item) => item.status !== "archived");

  if (!canRead) {
    return (
      <main className="flex-1 w-full px-4 sm:px-6 py-4">
        <section className="rounded-xl border border-[#E5DFD7] bg-white px-5 py-10 text-center">
          <Inbox className="mx-auto h-8 w-8 text-[#8C837A]" />
          <h1 className="mt-3 text-sm font-semibold text-[#231B18]">{t("inbox.title")}</h1>
          <p role="status" className="mt-1 text-xs text-[#6E655E]">
            {t("inbox.no_access")}
          </p>
        </section>
      </main>
    );
  }

  const handleCapture = (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (clean.length < 2) {
      setError("Escribe al menos 2 caracteres para capturar.");
      return;
    }
    setError("");
    onCaptureItem?.({
      title: clean.slice(0, 120),
      content: clean,
      sourceType: "text",
      status: "open",
    });
    setText("");
  };

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-4 space-y-4 text-[#231B18]">
      <section className="bg-white border border-[#E5DFD7] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18]">
            {t("inbox.title")}
          </h1>
          <p className="text-xs text-[#6E655E] mt-0.5">{t("inbox.subtitle")}</p>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => onAskCoach?.("Ayúdame a organizar mi bandeja de entrada.")}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] text-white text-xs font-semibold transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            {t("common.ask_coach")}
          </button>
        )}
      </section>

      {canWrite && (
        <form
          onSubmit={handleCapture}
          className="bg-white border border-[#E5DFD7] rounded-xl p-4 space-y-2.5"
        >
          {error && (
            <p role="alert" className="rounded bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white">
              {error}
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("inbox.placeholder")}
              aria-label={t("inbox.placeholder")}
              className="flex-1 rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2.5 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("inbox.capture")}
            </button>
          </div>
        </form>
      )}

      <section className="bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
        {openItems.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#2F6F4E] text-white">
              <Inbox className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#231B18]">{t("inbox.empty")}</p>
          </div>
        ) : (
          <div className="divide-y divide-[#EDE7DF]">
            {openItems.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                        item.status === "processed" ? "bg-[#2F6F4E]" : "bg-[#B45309]"
                      }`}
                    >
                      {item.status === "processed" ? "Procesado" : "Pendiente"}
                    </span>
                    <span className="text-[11px] text-[#6E655E]">
                      {item.sourceType || "texto"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#231B18]">{item.title}</p>
                  {item.content && item.content !== item.title && (
                    <p className="text-[11.5px] text-[#6E655E] mt-0.5">{item.content}</p>
                  )}
                </div>

                {canWrite && (
                  <div className="flex flex-wrap items-center gap-1.5 flex-shrink-0">
                    {item.status !== "processed" && (
                      <>
                        <button
                          type="button"
                          onClick={() => onConvertToTask?.(item)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#A35232] hover:bg-[#8B4522] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          {t("inbox.convert_task")}
                        </button>
                        <button
                          type="button"
                          onClick={() => onConvertToEvent?.(item)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {t("inbox.convert_event")}
                        </button>
                        {onArchiveItem && (
                          <button
                            type="button"
                            onClick={() => onArchiveItem(item.id)}
                            className="p-1.5 rounded-md bg-[#FAF7F3] border border-[#DDD5CB] text-[#6E655E] hover:text-[#231B18]"
                            title="Archivar"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                    {onDeleteItem && (
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1.5 rounded-md bg-[#FAF7F3] border border-[#DDD5CB] text-[#6E655E] hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors"
                        title={t("common.delete")}
                        aria-label={`${t("common.delete")} ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
