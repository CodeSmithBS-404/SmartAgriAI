"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, BookOpenText, Calculator, FlaskConical, Sprout } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getCuratedVarieties } from "@/lib/cropVarieties";

type LandUnit = "acre" | "bigha" | "katha" | "hectare";
type BighaPreset = "wb_assam" | "bihar_up" | "standard";

interface DosageCropSpec {
  id: string;
  canonicalCrop: string;
  ureaKgPerAcre: number;
  dapKgPerAcre: number;
  mopKgPerAcre: number;
  seedKgPerAcre: number;
  basalHint: { en: string; hi: string; bn: string };
  topDressHint: { en: string; hi: string; bn: string };
}

const DOSAGE_CROPS: DosageCropSpec[] = [
  {
    id: "rice",
    canonicalCrop: "Paddy / Rice",
    ureaKgPerAcre: 75,
    dapKgPerAcre: 45,
    mopKgPerAcre: 30,
    seedKgPerAcre: 16,
    basalHint: {
      en: "Apply 100% DAP + 50% MOP + 25% Urea before transplanting.",
      hi: "रोपाई से पहले 100% डीएपी + 50% एमओपी + 25% यूरिया दें।",
      bn: "রোপণের আগে ১০০% ডিএপি + ৫০% এমওপি + ২৫% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Split remaining Urea at Tillering (25 DAS) and Panicle Initiation (45 DAS).",
      hi: "शेष यूरिया कल्ले निकलते समय (25 दिन) और बाली बनते समय (45 दिन) दें।",
      bn: "বাকি ইউরিয়া কুশি ছাড়ার সময় (২৫ দিন) ও শীষ বেরোনোর আগে (৪৫ দিন) দিন।",
    },
  },
  {
    id: "potato",
    canonicalCrop: "Potato",
    ureaKgPerAcre: 110,
    dapKgPerAcre: 95,
    mopKgPerAcre: 75,
    seedKgPerAcre: 650,
    basalHint: {
      en: "Apply 100% DAP + 100% MOP + 50% Urea in furrows at planting.",
      hi: "बुवाई के समय नालियों में 100% डीएपी + 100% एमओपी + 50% यूरिया डालें।",
      bn: "লাগানোর সময় সারিতে ১০০% ডিএপি + ১০০% এমওপি + ৫০% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Apply remaining 50% Urea during first earthing-up (30–35 DAP).",
      hi: "पहली मिट्टी चढ़ाते समय (30–35 दिन) शेष 50% यूरिया दें।",
      bn: "প্রথম মাটি দেওয়ার সময় (৩০–৩৫ দিন) বাকি ৫০% ইউরিয়া দিন।",
    },
  },
  {
    id: "wheat",
    canonicalCrop: "Wheat",
    ureaKgPerAcre: 90,
    dapKgPerAcre: 55,
    mopKgPerAcre: 25,
    seedKgPerAcre: 42,
    basalHint: {
      en: "Apply 100% DAP + 100% MOP + 35% Urea at sowing.",
      hi: "बुवाई के समय 100% डीएपी + 100% एमओपी + 35% यूरिया दें।",
      bn: "বপনের সময় ১০০% ডিএপি + ১০০% এমওপি + ৩৫% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Top-dress remaining Urea after Crown Root Irrigation (21–25 DAS) & 45 DAS.",
      hi: "पहली सिंचाई (21–25 दिन) और 45 दिन पर शेष यूरिया का छिड़काव करें।",
      bn: "প্রথম সেচ (২১–২৫ দিন) ও ৪৫ দিনে বাকি ইউরিয়া উপরি প্রয়োগ করুন।",
    },
  },
  {
    id: "mustard",
    canonicalCrop: "Mustard",
    ureaKgPerAcre: 55,
    dapKgPerAcre: 40,
    mopKgPerAcre: 20,
    seedKgPerAcre: 2,
    basalHint: {
      en: "Apply 100% DAP + 100% MOP + 50% Urea before sowing (+10 kg Sulphur/acre).",
      hi: "बुवाई से पहले 100% डीएपी + 100% एमओपी + 50% यूरिया (+10 किग्रा सल्फर) दें।",
      bn: "বপনের আগে ১০০% ডিএপি + ১০০% এমওপি + ৫০% ইউরিয়া (+১০ কেজি সালফার) দিন।",
    },
    topDressHint: {
      en: "Top-dress remaining 50% Urea at 30–35 DAS after first irrigation.",
      hi: "पहली सिंचाई के बाद 30–35 दिन पर शेष 50% यूरिया डालें।",
      bn: "প্রথম সেচের পর ৩০–৩৫ দিনে বাকি ৫০% ইউরিয়া দিন।",
    },
  },
  {
    id: "maize",
    canonicalCrop: "Maize",
    ureaKgPerAcre: 95,
    dapKgPerAcre: 55,
    mopKgPerAcre: 30,
    seedKgPerAcre: 8,
    basalHint: {
      en: "Apply 100% DAP + 100% MOP + 25% Urea in seedbed.",
      hi: "बुवाई पर 100% डीएपी + 100% एमओपी + 25% यूरिया दें।",
      bn: "বপনের সময় ১০০% ডিএপি + ১০০% এমওপি + ২৫% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Split remaining Urea at Knee-High (30 DAS) and Tasseling (50 DAS).",
      hi: "घुटने तक की अवस्था (30 दिन) व भुट्टा बनते समय (50 दिन) शेष यूरिया दें।",
      bn: "হাঁটু সমান উচ্চতায় (৩০ দিন) ও মোচা আসার আগে (৫০ দিন) বাকি ইউরিয়া দিন।",
    },
  },
  {
    id: "tomato",
    canonicalCrop: "Tomato",
    ureaKgPerAcre: 85,
    dapKgPerAcre: 65,
    mopKgPerAcre: 50,
    seedKgPerAcre: 0.15,
    basalHint: {
      en: "Apply 100% DAP + 50% MOP + 30% Urea into beds before transplanting.",
      hi: "रोपाई से पहले क्यारियों में 100% डीएपी + 50% एमओपी + 30% यूरिया मिलाएं।",
      bn: "চারা রোপণের আগে বেডে ১০০% ডিএপি + ৫০% এমওপি + ৩০% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Top-dress remaining Urea & MOP in 2 splits at flowering (30 & 55 DAT).",
      hi: "फूल आने पर (30 और 55 दिन) दो बार में शेष यूरिया व पोटाश दें।",
      bn: "ফুল আসার সময় (৩০ ও ৫৫ দিনে) দুই কিস্তিতে বাকি ইউরিয়া ও পটাশ দিন।",
    },
  },
  {
    id: "onion",
    canonicalCrop: "Onion",
    ureaKgPerAcre: 80,
    dapKgPerAcre: 55,
    mopKgPerAcre: 45,
    seedKgPerAcre: 3.5,
    basalHint: {
      en: "Apply 100% DAP + 50% MOP + 35% Urea before transplanting.",
      hi: "रोपाई से पहले 100% डीएपी + 50% एमओपी + 35% यूरिया डालें।",
      bn: "চারা লাগানোর আগে ১০০% ডিএপি + ৫০% এমওপি + ৩৫% ইউরিয়া দিন।",
    },
    topDressHint: {
      en: "Apply remaining Urea + MOP at 30 DAT and bulb initiation (45–50 DAT).",
      hi: "30 दिन व कंद बनते समय (45–50 दिन) शेष यूरिया व एमओपी दें।",
      bn: "৩০ দিন ও কন্দ গঠনের সময় (৪৫–৫০ দিন) বাকি ইউরিয়া ও এমওপি দিন।",
    },
  },
];

const BIGHA_TO_ACRE: Record<BighaPreset, number> = {
  wb_assam: 0.3306,
  bihar_up: 0.625,
  standard: 0.4,
};

export function DosageCalculatorCard() {
  const {
    t,
    language,
    activeCrop,
    farmProfile,
    setMarketPrefill,
    addKhataEntry,
    setActiveTab,
    showToast,
  } = useApp();

  const [cropId, setCropId] = useState<string>(() => {
    const found = DOSAGE_CROPS.find((c) => c.id === activeCrop.cropId);
    return found ? found.id : "rice";
  });
  const [variety, setVariety] = useState<string>("");
  const [areaValue, setAreaValue] = useState<number>(
    farmProfile.acreage > 0 ? farmProfile.acreage : 1
  );
  const [unit, setUnit] = useState<LandUnit>("acre");
  const [bighaPreset, setBighaPreset] = useState<BighaPreset>("wb_assam");

  const cropSpec = useMemo(
    () => DOSAGE_CROPS.find((c) => c.id === cropId) ?? DOSAGE_CROPS[0],
    [cropId]
  );

  const varieties = useMemo(
    () => getCuratedVarieties(cropSpec.canonicalCrop),
    [cropSpec.canonicalCrop]
  );

  const activeVariety = useMemo(() => {
    if (variety && varieties.includes(variety)) return variety;
    return varieties[0] || "";
  }, [varieties, variety]);

  const acres = useMemo(() => {
    const safeArea = Math.max(0, areaValue || 0);
    if (unit === "acre") return safeArea;
    if (unit === "hectare") return safeArea * 2.47105;
    if (unit === "katha") return safeArea * (BIGHA_TO_ACRE[bighaPreset] / 20);
    return safeArea * BIGHA_TO_ACRE[bighaPreset];
  }, [areaValue, unit, bighaPreset]);

  const hectares = acres / 2.47105;

  // Hybrid / Aromatic / Heavy tuber varieties get a slight realistic scaling factor
  const varietyFactor = useMemo(() => {
    const v = activeVariety.toLowerCase();
    if (v.includes("hybrid") || v.includes("jyoti")) return 1.05;
    if (v.includes("basmati") || v.includes("gobindobhog")) return 0.88;
    return 1.0;
  }, [activeVariety]);

  const ureaKg = Math.round(cropSpec.ureaKgPerAcre * acres * varietyFactor);
  const dapKg = Math.round(cropSpec.dapKgPerAcre * acres * varietyFactor);
  const mopKg = Math.round(cropSpec.mopKgPerAcre * acres * varietyFactor);
  const seedKg = Number((cropSpec.seedKgPerAcre * acres).toFixed(1));

  // Standard Indian retail/subsidized input reference (Urea ~₹6/kg, DAP ~₹27/kg, MOP ~₹33/kg)
  const estFertCost = Math.round(ureaKg * 6 + dapKg * 27 + mopKg * 33);

  const toBags = (kg: number) => (kg / 50).toFixed(1);

  return (
    <section
      id="dosage-calculator-section"
      className="agri-glass-card space-y-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
            <Calculator className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50 sm:text-lg">
              {t.dosageCalc.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t.dosageCalc.subtitle}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-[11px] font-extrabold text-[#064E3B] dark:text-emerald-300">
          {acres.toFixed(2)} {t.dosageCalc.unitAcre} • {hectares.toFixed(2)}{" "}
          {t.dosageCalc.unitHectare}
        </span>
      </div>

      {/* Inputs Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="dosage-crop"
            className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            {t.dosageCalc.cropLabel}
          </label>
          <select
            id="dosage-crop"
            value={cropId}
            onChange={(e) => {
              setCropId(e.target.value);
              setVariety("");
            }}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100"
          >
            {DOSAGE_CROPS.map((c) => (
              <option
                key={c.id}
                value={c.id}
                className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
              >
                {c.canonicalCrop}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="dosage-variety"
            className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            {t.dosageCalc.varietyLabel}
          </label>
          <select
            id="dosage-variety"
            value={activeVariety}
            onChange={(e) => setVariety(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100"
          >
            {varieties.map((v) => (
              <option
                key={v}
                value={v}
                className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
              >
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="dosage-area"
            className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            {t.dosageCalc.areaLabel}
          </label>
          <input
            id="dosage-area"
            type="number"
            min={0.1}
            step={0.1}
            value={areaValue}
            onChange={(e) =>
              setAreaValue(Math.max(0, Number(e.target.value) || 0))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-base font-extrabold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100 sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="dosage-unit"
            className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            {t.dosageCalc.unitLabel}
          </label>
          <select
            id="dosage-unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as LandUnit)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-white/15 dark:bg-[#1A2430] dark:text-slate-100"
          >
            <option
              value="acre"
              className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
            >
              {t.dosageCalc.unitAcre}
            </option>
            <option
              value="bigha"
              className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
            >
              {t.dosageCalc.unitBigha}
            </option>
            <option
              value="katha"
              className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
            >
              {t.dosageCalc.unitKatha}
            </option>
            <option
              value="hectare"
              className="bg-white text-slate-900 dark:bg-[#1A2430] dark:text-slate-100"
            >
              {t.dosageCalc.unitHectare}
            </option>
          </select>
        </div>
      </div>

      {/* Regional Bigha / Katha Conversion Preset Bar */}
      {(unit === "bigha" || unit === "katha") && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-950/10 bg-slate-50/85 px-3 py-2 dark:border-white/[0.1] dark:bg-[#1A2430]">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.dosageCalc.bighaRegionLabel}:
          </span>
          {(
            [
              { id: "wb_assam", label: t.dosageCalc.bighaWbAssam },
              { id: "bihar_up", label: t.dosageCalc.bighaBiharUp },
              { id: "standard", label: t.dosageCalc.bighaStandard },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setBighaPreset(preset.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                bighaPreset === preset.id
                  ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/12 dark:bg-[#111820] dark:text-slate-300"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Fertilizer & Seed Output Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: t.dosageCalc.ureaLabel,
            kg: ureaKg,
            bags: toBags(ureaKg),
            accent: "text-emerald-700 dark:text-emerald-300",
          },
          {
            label: t.dosageCalc.dapLabel,
            kg: dapKg,
            bags: toBags(dapKg),
            accent: "text-teal-700 dark:text-teal-300",
          },
          {
            label: t.dosageCalc.mopLabel,
            kg: mopKg,
            bags: toBags(mopKg),
            accent: "text-amber-700 dark:text-amber-300",
          },
          {
            label: t.dosageCalc.seedRateLabel,
            kg: seedKg,
            bags: null,
            accent: "text-sky-700 dark:text-sky-300",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-white/[0.12] dark:bg-[#1A2430]"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {item.label}
            </p>
            <p className={`mt-1 text-xl font-black ${item.accent}`}>
              {item.kg} <span className="text-xs font-bold">kg</span>
            </p>
            {item.bags !== null ? (
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-300">
                ≈ {item.bags} {t.dosageCalc.bagsUnit}
              </p>
            ) : (
              <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-300">
                <Sprout className="h-3 w-3 text-emerald-500" />
                {activeVariety || cropSpec.canonicalCrop}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Split Application Timing + Est Cost & 1-Click Export */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/85 p-3.5 text-xs dark:border-white/[0.12] dark:bg-[#1A2430] lg:col-span-8">
          <p className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            <FlaskConical className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.dosageCalc.splitScheduleTitle}</span>
          </p>
          <p className="text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">
              {t.dosageCalc.basalLabel}:
            </strong>{" "}
            {cropSpec.basalHint[language]}
          </p>
          <p className="text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">
              {t.dosageCalc.topDressLabel}:
            </strong>{" "}
            {cropSpec.topDressHint[language]}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 dark:bg-emerald-500/12 lg:col-span-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
              {t.dosageCalc.estCostLabel}
            </p>
            <p className="mt-0.5 text-2xl font-black text-slate-900 dark:text-slate-50">
              ₹{estFertCost.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMarketPrefill({
                  crop: cropSpec.canonicalCrop,
                  variety: activeVariety,
                  fertilizerCost: estFertCost,
                });
                showToast(t.dosageCalc.sentToProfitToast, "success");
                setActiveTab("market");
              }}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-transform hover:opacity-95 active:scale-[0.98] dark:from-emerald-600 dark:to-teal-600"
            >
              <span>{t.dosageCalc.sendToProfitBtn}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                void addKhataEntry({
                  type: "expense",
                  crop: cropSpec.canonicalCrop,
                  category: "fertilizer",
                  amount: estFertCost,
                  note: `${ureaKg}kg Urea + ${dapKg}kg DAP + ${mopKg}kg MOP (${acres.toFixed(2)} acres)`,
                  entryDate: new Date().toISOString().slice(0, 10),
                });
                showToast(t.khata.loggedFromCalcToast, "success");
              }}
              className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-emerald-700/25 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#064E3B] transition-colors hover:bg-emerald-50 active:scale-[0.98] dark:border-emerald-400/25 dark:bg-[#111820] dark:text-emerald-300 dark:hover:bg-white/10"
            >
              <BookOpenText className="h-3.5 w-3.5 shrink-0" />
              <span>{t.khata.logToKhataBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
