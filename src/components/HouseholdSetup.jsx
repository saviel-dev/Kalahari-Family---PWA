import React, { useState } from "react";
import { Building2, Check, Globe, Clock, Coins, AlertCircle } from "lucide-react";
import { useI18n } from "../i18n/I18nContext";

const TIMEZONES = [
  "Africa/Sao_Tome",
  "Europe/Lisbon",
  "America/New_York",
  "America/Bogota",
  "UTC",
];

const CURRENCIES = ["STN", "EUR", "USD"];

export default function HouseholdSetup({
  initialName = "",
  initialTimezone = "Africa/Sao_Tome",
  initialCurrency = "STN",
  onComplete,
  onSkip,
}) {
  const { locale, setLocale, t } = useI18n();
  const [name, setName] = useState(initialName);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [defaultCurrency, setDefaultCurrency] = useState(initialCurrency);
  const [defaultLocale, setDefaultLocale] = useState(locale);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Ingresa un nombre válido de al menos 2 caracteres.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      setLocale(defaultLocale);
      await onComplete?.({
        name: trimmed,
        timezone,
        defaultCurrency,
        defaultLocale,
        setupCompleted: true,
      });
    } catch (err) {
      setError(err?.message || "No se pudo guardar la configuración inicial del hogar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F3EE] px-4 py-8 flex items-center justify-center text-[#231B18]">
      <section className="w-full max-w-lg rounded-2xl border border-[#E5DFD7] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#A35232] text-white flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18]">
              {t("setup.title")}
            </h1>
            <p className="text-xs text-[#6E655E] mt-0.5">{t("setup.subtitle")}</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="setup-org-name"
              className="block text-xs font-semibold text-[#231B18] mb-1.5"
            >
              {t("setup.org_name")}
            </label>
            <input
              id="setup-org-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Kalahari Family — Micondo"
              className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="setup-timezone"
                className="flex items-center gap-1 text-xs font-semibold text-[#231B18] mb-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-[#A35232]" />
                {t("setup.timezone")}
              </label>
              <select
                id="setup-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-2.5 py-2.5 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="setup-currency"
                className="flex items-center gap-1 text-xs font-semibold text-[#231B18] mb-1.5"
              >
                <Coins className="w-3.5 h-3.5 text-[#A35232]" />
                {t("setup.currency")}
              </label>
              <select
                id="setup-currency"
                value={defaultCurrency}
                onChange={(e) => setDefaultCurrency(e.target.value)}
                className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-2.5 py-2.5 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="setup-locale"
                className="flex items-center gap-1 text-xs font-semibold text-[#231B18] mb-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#A35232]" />
                {t("setup.language")}
              </label>
              <select
                id="setup-locale"
                value={defaultLocale}
                onChange={(e) => setDefaultLocale(e.target.value)}
                className="w-full rounded-lg border border-[#DDD5CB] bg-[#FAF8F5] px-2.5 py-2.5 text-xs text-[#231B18] focus:border-[#A35232] focus:bg-white focus:outline-none"
              >
                <option value="es">Español</option>
                <option value="pt">Português</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="px-4 py-2.5 rounded-md bg-[#FAF7F3] border border-[#DDD5CB] text-xs font-semibold text-[#4A433E] hover:bg-[#EFE9E1]"
              >
                {t("common.cancel")}
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              <Check className="w-4 h-4" />
              {saving ? t("common.loading") : t("setup.submit")}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
