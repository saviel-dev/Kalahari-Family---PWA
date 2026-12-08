import React, { useMemo, useState } from "react";
import { MapPin, Plus, Trash2, Pencil, Check, X, Bot, ChevronRight } from "lucide-react";
import { useI18n } from "../../../i18n/I18nContext";

const LOCATION_TYPES = [
  { id: "property", label: "Propiedad" },
  { id: "building", label: "Edificación" },
  { id: "room", label: "Habitación" },
  { id: "area", label: "Área operativa" },
  { id: "storage", label: "Almacén" },
];

export default function LocationsView({
  locations = [],
  canWrite = true,
  onCreateLocation,
  onUpdateLocation,
  onDeleteLocation,
  onAskCoach,
}) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [locationType, setLocationType] = useState("area");
  const [parentLocationId, setParentLocationId] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", locationType: "area", description: "" });

  const locationsById = useMemo(
    () => new Map(locations.map((loc) => [loc.id, loc])),
    [locations]
  );

  const getHierarchyPath = (loc) => {
    const chain = [];
    let current = loc;
    const seen = new Set();
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      chain.unshift(current.name);
      current = current.parentLocationId
        ? locationsById.get(current.parentLocationId)
        : null;
    }
    return chain;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError("Escribe un nombre de ubicación válido.");
      return;
    }
    setError("");
    onCreateLocation?.({
      name: clean,
      locationType,
      parentLocationId: parentLocationId || null,
      description: description.trim(),
    });
    setName("");
    setDescription("");
    setParentLocationId("");
  };

  const startEdit = (loc) => {
    setEditingId(loc.id);
    setEditForm({
      name: loc.name || "",
      locationType: loc.locationType || "area",
      description: loc.description || "",
    });
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    const clean = editForm.name.trim();
    if (clean.length < 2) {
      setError("Escribe un nombre de ubicación válido.");
      return;
    }
    setError("");
    await onUpdateLocation?.(editingId, {
      name: clean,
      locationType: editForm.locationType,
      description: editForm.description.trim(),
    });
    setEditingId(null);
  };

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-4 space-y-4 text-[#231B18]">
      <section className="bg-white border border-[#E5DFD7] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18]">
            {t("locations.title")}
          </h1>
          <p className="text-xs text-[#6E655E] mt-0.5">{t("locations.subtitle")}</p>
        </div>

        <button
          type="button"
          onClick={() => onAskCoach?.("Muéstrame las ubicaciones registradas.")}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] text-white text-xs font-semibold transition-colors"
        >
          <Bot className="w-3.5 h-3.5" />
          {t("common.ask_coach")}
        </button>
      </section>

      {canWrite && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E5DFD7] rounded-xl p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-[#231B18]">{t("locations.add")}</h2>
          {error && (
            <p role="alert" className="rounded bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("locations.name")}
              aria-label={t("locations.name")}
              className="rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            />
            <select
              value={parentLocationId}
              onChange={(e) => setParentLocationId(e.target.value)}
              aria-label={t("locations.parent")}
              className="rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            >
              <option value="">{t("locations.root")}</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {getHierarchyPath(loc).join(" → ")}
                </option>
              ))}
            </select>
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value)}
              aria-label={t("locations.type")}
              className="rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            >
              {LOCATION_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("locations.add")}
            </button>
          </div>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notas o referencia operativa (opcional)"
            className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
          />
        </form>
      )}

      <section className="bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
        {locations.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#A35232] text-white">
              <MapPin className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#231B18]">{t("locations.empty")}</p>
          </div>
        ) : (
          <div className="divide-y divide-[#EDE7DF]">
            {locations.map((loc) => {
              const pathChain = getHierarchyPath(loc);
              const isEditing = editingId === loc.id;
              return (
                <div
                  key={loc.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} className="flex-1 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                        aria-label={t("locations.name")}
                        className="flex-1 min-w-[140px] rounded-lg border border-[#A35232] bg-white px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none"
                      />
                      <select
                        value={editForm.locationType}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, locationType: e.target.value }))}
                        className="rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#231B18]"
                      >
                        {LOCATION_TYPES.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editForm.description}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Notas (opcional)"
                        className="flex-1 min-w-[140px] rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#231B18]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-md bg-[#2F6F4E] px-2.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {t("common.save")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-md border border-[#DDD5CB] text-[#6E655E] hover:text-[#231B18]"
                        aria-label={t("common.cancel")}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#231B18] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            {loc.locationType || "area"}
                          </span>
                          <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-[#231B18]">
                            {pathChain.map((segment, index) => (
                              <React.Fragment key={`${loc.id}-${index}`}>
                                {index > 0 && <ChevronRight className="w-3 h-3 text-[#8C837A]" />}
                                <span>{segment}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                        {loc.description && (
                          <p className="text-[11.5px] text-[#6E655E] mt-1">{loc.description}</p>
                        )}
                      </div>

                      {canWrite && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {onUpdateLocation && (
                            <button
                              type="button"
                              onClick={() => startEdit(loc)}
                              className="p-2 rounded-md text-[#6E655E] hover:bg-[#FAF7F3] hover:text-[#A35232] transition-colors"
                              title={t("common.edit")}
                              aria-label={`${t("common.edit")} ${loc.name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onDeleteLocation && (
                            <button
                              type="button"
                              onClick={() => onDeleteLocation(loc.id)}
                              className="p-2 rounded-md text-[#6E655E] hover:bg-[#B91C1C] hover:text-white transition-colors"
                              title={t("common.delete")}
                              aria-label={`${t("common.delete")} ${loc.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
