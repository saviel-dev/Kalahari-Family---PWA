import React, { useEffect, useState } from "react";
import { Bot, Search, ArrowUpRight } from "lucide-react";
import { useI18n } from "../../../i18n/I18nContext";
import { phase1Api } from "../../../services/phase1Api";

const SEARCH_RESULT_META = {
  person: { kind: "Persona", nav: "people" },
  location: { kind: "Ubicación", nav: "locations" },
  department: { kind: "Departamento", nav: "people" },
  task: { kind: "Tarea", nav: "management" },
  event: { kind: "Evento", nav: "calendar" },
  inbox_item: { kind: "Inbox", nav: "inbox" },
};

export default function GlobalSearchView({
  initialQuery = "",
  onNavigateTo,
  onAskCoach,
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState(initialQuery);
  const [apiResults, setApiResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState("idle");

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setApiResults([]);
      setSearchStatus("idle");
      return undefined;
    }

    let active = true;
    const timeoutId = window.setTimeout(() => {
      setSearchStatus("loading");
      phase1Api
        .search(clean)
        .then(({ results: matches = [] }) => {
          if (!active) return;
          setApiResults(
            matches.flatMap((result) => {
              const meta = SEARCH_RESULT_META[result.entityType];
              return meta
                ? [{ ...result, ...meta, id: `${result.entityType}-${result.id}` }]
                : [];
            })
          );
          setSearchStatus("ready");
        })
        .catch((error) => {
          if (!active) return;
          setApiResults([]);
          setSearchStatus("error");
          window.dispatchEvent(
            new CustomEvent("kalahari:backend-error", {
              detail: { message: `No se pudo buscar en la API de Kalahari. ${error.message}` },
            })
          );
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [query]);

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-4 space-y-4 text-[#231B18]">
      <section className="bg-white border border-[#E5DFD7] rounded-xl px-5 py-4 space-y-3">
        <div>
          <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18]">
            {t("search.title")}
          </h1>
          <p className="text-xs text-[#6E655E] mt-0.5">{t("search.subtitle")}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <label className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C837A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => onAskCoach?.(query.trim() || "¿Qué debo hacer hoy?")}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            {t("search.send_to_coach")}
          </button>
        </div>
      </section>

      <section className="bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
        {!query.trim() ? (
          <p className="px-5 py-10 text-center text-xs text-[#6E655E]">
            {t("search.placeholder")}
          </p>
        ) : searchStatus === "loading" ? (
          <p role="status" className="px-5 py-10 text-center text-xs text-[#6E655E]">
            Buscando registros autorizados…
          </p>
        ) : searchStatus === "error" ? (
          <p role="alert" className="px-5 py-10 text-center text-xs text-[#A72E27]">
            No se pudo completar la búsqueda. Inténtalo nuevamente.
          </p>
        ) : apiResults.length === 0 ? (
          <div className="px-5 py-10 text-center space-y-3">
            <p className="text-xs text-[#6E655E]">
              {t("search.no_results", { query: query.trim() })}
            </p>
            <button
              type="button"
              onClick={() => onAskCoach?.(query.trim())}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Bot className="w-3.5 h-3.5" />
              {t("search.send_to_coach")}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EDE7DF]">
            {apiResults.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onNavigateTo?.(entry.nav)}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#FAF7F3] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#231B18] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {entry.kind}
                    </span>
                    <span className="text-xs font-semibold text-[#231B18] truncate">
                      {entry.title}
                    </span>
                  </div>
                  {entry.detail && (
                    <p className="text-[11px] text-[#6E655E] mt-1 truncate">{entry.detail}</p>
                  )}
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#A35232] flex-shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
