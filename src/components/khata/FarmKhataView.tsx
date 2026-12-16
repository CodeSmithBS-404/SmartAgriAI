"use client";

import React, { useDeferredValue, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpenText,
  Bug,
  Calendar,
  Check,
  Download,
  Droplets,
  Filter,
  FlaskConical,
  IndianRupee,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Share2,
  Sprout,
  Tractor,
  Trash2,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Warehouse,
  X,
} from "lucide-react";
import { BackButton } from "@/components/common/BackButton";
import { WheatStalkFlourish } from "@/components/common/BotanicalAccents";
import { SmartAutocompleteInput } from "@/components/SmartAutocompleteInput";
import { useApp } from "@/context/AppContext";
import { ACTIVE_CROP_IDS } from "@/lib/crop-stages";
import { getCropSuggestions } from "@/lib/searchCatalog";
import type {
  FarmKhataEntry,
  KhataEntryType,
  KhataExpenseCategory,
  KhataQuantityUnit,
} from "@/lib/types";

type SeasonFilter = "all" | "kharif" | "rabi" | "zaid";

const EXPENSE_CATEGORIES: Array<{
  id: KhataExpenseCategory;
  color: string;
  barClass: string;
  badgeBg: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "seeds",
    color: "text-emerald-700 dark:text-emerald-300",
    barClass: "bg-emerald-500",
    badgeBg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    icon: Sprout,
  },
  {
    id: "fertilizer",
    color: "text-teal-700 dark:text-teal-300",
    barClass: "bg-teal-500",
    badgeBg: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    icon: FlaskConical,
  },
  {
    id: "pesticide",
    color: "text-amber-700 dark:text-amber-300",
    barClass: "bg-amber-500",
    badgeBg: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: Bug,
  },
  {
    id: "irrigation",
    color: "text-sky-700 dark:text-sky-300",
    barClass: "bg-sky-500",
    badgeBg: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    icon: Droplets,
  },
  {
    id: "labor",
    color: "text-indigo-700 dark:text-indigo-300",
    barClass: "bg-indigo-500",
    badgeBg: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
    icon: Users,
  },
  {
    id: "machinery",
    color: "text-orange-700 dark:text-orange-300",
    barClass: "bg-orange-500",
    badgeBg: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    icon: Tractor,
  },
  {
    id: "transport",
    color: "text-cyan-700 dark:text-cyan-300",
    barClass: "bg-cyan-500",
    badgeBg: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    icon: Truck,
  },
  {
    id: "storage",
    color: "text-violet-700 dark:text-violet-300",
    barClass: "bg-violet-500",
    badgeBg: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    icon: Warehouse,
  },
  {
    id: "other",
    color: "text-slate-700 dark:text-slate-300",
    barClass: "bg-slate-400",
    badgeBg: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
    icon: Receipt,
  },
];

const CATEGORY_MAP = new Map(EXPENSE_CATEGORIES.map((c) => [c.id, c]));

function safePositiveNumber(raw: string | number | undefined): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n;
}

function getSeasonFromDate(entryDate: string): Exclude<SeasonFilter, "all"> {
  const match = /^\d{4}-(\d{2})-\d{2}/.exec(entryDate || "");
  const month = match ? Number(match[1]) : new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return "kharif";
  if (month === 4 || month === 5) return "zaid";
  return "rabi";
}

export function FarmKhataView() {
  const {
    t,
    language,
    activeCrop,
    khataEntries,
    khataLoading,
    khataError,
    refreshKhata,
    addKhataEntry,
    updateKhataEntry,
    deleteKhataEntry,
    showToast,
    showError,
  } = useApp();

  const defaultCropName = t(`cropStage.crop_${activeCrop.cropId}`);
  const todayIso = new Date().toISOString().slice(0, 10);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Quick Add / Edit Form State
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryType, setEntryType] = useState<KhataEntryType>("expense");
  const [cropName, setCropName] = useState<string>(defaultCropName);
  const [category, setCategory] = useState<KhataExpenseCategory>("fertilizer");
  const [quantity, setQuantity] = useState<string>("10");
  const [quantityUnit, setQuantityUnit] = useState<KhataQuantityUnit>("qtl");
  const [ratePerUnit, setRatePerUnit] = useState<string>("2400");
  const [manualAmount, setManualAmount] = useState<string>("");
  const [amountEditedManually, setAmountEditedManually] = useState(false);
  const [entryDate, setEntryDate] = useState<string>(todayIso);
  const [note, setNote] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  // Filter State
  const [typeFilter, setTypeFilter] = useState<"all" | KhataEntryType>("all");
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>("all");
  const [cropFilter, setCropFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [showAllEntries, setShowAllEntries] = useState(false);

  const cropPresets = useMemo(
    () => ACTIVE_CROP_IDS.map((cid) => t(`cropStage.crop_${cid}`)),
    [t]
  );

  const computedSaleAmount = useMemo(() => {
    const q = safePositiveNumber(quantity);
    const r = safePositiveNumber(ratePerUnit);
    return Math.max(0, Math.round(q * r));
  }, [quantity, ratePerUnit]);

  const effectiveAmount =
    entryType === "sale" && !amountEditedManually
      ? computedSaleAmount
      : Math.max(0, Math.round(safePositiveNumber(manualAmount) * 100) / 100);

  const uniqueCropsInLedger = useMemo(() => {
    const set = new Set<string>();
    for (const e of khataEntries) {
      if (e.crop?.trim()) set.add(e.crop.trim());
    }
    return Array.from(set);
  }, [khataEntries]);

  const filteredEntries = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return khataEntries.filter((entry) => {
      if (typeFilter !== "all" && entry.type !== typeFilter) return false;
      if (
        seasonFilter !== "all" &&
        getSeasonFromDate(entry.entryDate) !== seasonFilter
      ) {
        return false;
      }
      if (
        cropFilter !== "all" &&
        entry.crop.toLowerCase() !== cropFilter.toLowerCase()
      ) {
        return false;
      }
      if (dateFrom && entry.entryDate < dateFrom) return false;
      if (dateTo && entry.entryDate > dateTo) return false;
      if (q) {
        const hay = `${entry.crop} ${entry.category || ""} ${entry.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    cropFilter,
    dateFrom,
    dateTo,
    khataEntries,
    deferredSearchQuery,
    seasonFilter,
    typeFilter,
  ]);

  const visibleEntries = useMemo(
    () => (showAllEntries ? filteredEntries : filteredEntries.slice(0, 24)),
    [filteredEntries, showAllEntries]
  );

  const summary = useMemo(() => {
    let totalSpent = 0;
    let totalRevenue = 0;
    let totalSoldQtl = 0;
    const catTotals: Record<KhataExpenseCategory, number> = {
      seeds: 0,
      fertilizer: 0,
      pesticide: 0,
      irrigation: 0,
      labor: 0,
      machinery: 0,
      transport: 0,
      storage: 0,
      other: 0,
    };

    const cropMap = new Map<
      string,
      {
        crop: string;
        spent: number;
        revenue: number;
        soldQtl: number;
        count: number;
      }
    >();

    for (const item of filteredEntries) {
      const cropLabel = (item.crop || defaultCropName).trim();
      const cropKey = cropLabel.toLowerCase();
      const cropRec = cropMap.get(cropKey) ?? {
        crop: cropLabel,
        spent: 0,
        revenue: 0,
        soldQtl: 0,
        count: 0,
      };
      cropRec.count += 1;

      const amt = safePositiveNumber(item.amount);
      if (item.type === "sale") {
        totalRevenue += amt;
        cropRec.revenue += amt;
        const qty = safePositiveNumber(item.quantity);
        if (qty > 0) {
          const qtl = item.quantityUnit === "kg" ? qty / 100 : qty;
          totalSoldQtl += qtl;
          cropRec.soldQtl += qtl;
        }
      } else {
        totalSpent += amt;
        cropRec.spent += amt;
        const cat = item.category ?? "other";
        catTotals[cat] = (catTotals[cat] || 0) + amt;
      }
      cropMap.set(cropKey, cropRec);
    }

    const netProfit = totalRevenue - totalSpent;
    const roiPercent =
      totalSpent > 0
        ? Math.round((netProfit / totalSpent) * 100)
        : totalRevenue > 0
          ? 100
          : 0;
    const breakEvenPerQtl =
      totalSoldQtl > 0 && totalSpent > 0
        ? Math.round(totalSpent / totalSoldQtl)
        : 0;
    const breakEvenPerKg =
      totalSoldQtl > 0 && totalSpent > 0
        ? Number((totalSpent / (totalSoldQtl * 100)).toFixed(2))
        : 0;

    const categoryBreakdown = EXPENSE_CATEGORIES.map((c) => ({
      ...c,
      amount: Math.round(catTotals[c.id] || 0),
      percent:
        totalSpent > 0
          ? Math.round(((catTotals[c.id] || 0) / totalSpent) * 100)
          : 0,
    }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const cropBreakdown = Array.from(cropMap.values())
      .map((c) => {
        const net = Math.round(c.revenue - c.spent);
        const beQtl =
          c.soldQtl > 0 && c.spent > 0 ? Math.round(c.spent / c.soldQtl) : 0;
        const beKg =
          c.soldQtl > 0 && c.spent > 0
            ? Number((c.spent / (c.soldQtl * 100)).toFixed(2))
            : 0;
        return {
          crop: c.crop,
          spent: Math.round(c.spent),
          revenue: Math.round(c.revenue),
          net,
          breakEvenQtl: beQtl,
          breakEvenKg: beKg,
          count: c.count,
        };
      })
      .sort((a, b) => b.spent + b.revenue - (a.spent + a.revenue));

    return {
      totalSpent: Math.round(totalSpent),
      totalRevenue: Math.round(totalRevenue),
      netProfit: Math.round(netProfit),
      roiPercent,
      totalSoldQtl: Number(totalSoldQtl.toFixed(2)),
      breakEvenPerQtl,
      breakEvenPerKg,
      categoryBreakdown,
      cropBreakdown,
    };
  }, [defaultCropName, filteredEntries]);

  const resetForm = () => {
    setEditingEntryId(null);
    setEntryType("expense");
    setCropName(defaultCropName);
    setCategory("fertilizer");
    setQuantity("10");
    setQuantityUnit("qtl");
    setRatePerUnit("2400");
    setManualAmount("");
    setAmountEditedManually(false);
    setEntryDate(todayIso);
    setNote("");
  };

  const handleStartEdit = (entry: FarmKhataEntry) => {
    setEditingEntryId(entry.id);
    setEntryType(entry.type);
    setCropName(entry.crop || defaultCropName);
    setCategory(entry.category ?? "other");
    setQuantity(entry.quantity ? String(entry.quantity) : "10");
    setQuantityUnit(entry.quantityUnit ?? "qtl");
    setRatePerUnit(entry.ratePerUnit ? String(entry.ratePerUnit) : "2400");
    setManualAmount(String(entry.amount || ""));
    setAmountEditedManually(true);
    setEntryDate(entry.entryDate || todayIso);
    setNote(entry.note ?? "");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCrop = cropName.trim() || defaultCropName;
    if (effectiveAmount <= 0) {
      showError(t.khata.invalidAmountError);
      return;
    }

    setSubmitting(true);
    try {
      const qVal =
        entryType === "sale" && safePositiveNumber(quantity) > 0
          ? safePositiveNumber(quantity)
          : undefined;
      const rVal =
        entryType === "sale" && safePositiveNumber(ratePerUnit) > 0
          ? safePositiveNumber(ratePerUnit)
          : undefined;

      const payload = {
        type: entryType,
        crop: cleanCrop,
        category: entryType === "expense" ? category : undefined,
        amount: effectiveAmount,
        quantity: qVal,
        quantityUnit: entryType === "sale" && qVal ? quantityUnit : undefined,
        ratePerUnit: rVal,
        note: note.trim() || undefined,
        entryDate: entryDate || todayIso,
      };

      if (editingEntryId) {
        await updateKhataEntry(editingEntryId, payload);
        showToast(t.khata.entryUpdatedToast, "success");
        resetForm();
      } else {
        await addKhataEntry(payload);
        setManualAmount("");
        setAmountEditedManually(false);
        setNote("");
        showToast(t.khata.entrySavedToast, "success");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredEntries.length === 0) return;
    const esc = (val: string | number | undefined) => {
      const raw = String(val ?? "");
      // Neutralize spreadsheet formula triggers (=, +, -, @, tab, CR)
      const safe = /^[=+\-@\t\r]/.test(raw.trimStart()) ? `'${raw}` : raw;
      return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const header = [
      "Date",
      "Season",
      "Type",
      "Crop",
      "Category",
      "Quantity",
      "Unit",
      "Rate (INR)",
      "Amount (INR)",
      "Note",
    ].join(",");
    const rows = filteredEntries.map((item) =>
      [
        esc(item.entryDate),
        esc(getSeasonFromDate(item.entryDate)),
        esc(item.type),
        esc(item.crop),
        esc(item.category ? t.khata[`cat_${item.category}`] : "-"),
        esc(item.quantity ?? ""),
        esc(item.quantityUnit ?? ""),
        esc(item.ratePerUnit ?? ""),
        esc(item.amount),
        esc(item.note ?? ""),
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smartagri-farm-khata-${todayIso}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t.khata.csvDownloadedToast, "success");
  };

  const handleWhatsAppShare = () => {
    const lines = [
      `📒 *SmartAgri AI — ${t.khata.title}*`,
      `${t.khata.totalSpent}: ₹${summary.totalSpent.toLocaleString("en-IN")}`,
      `${t.khata.totalRevenue}: ₹${summary.totalRevenue.toLocaleString("en-IN")}`,
      `${t.khata.netProfit}: ₹${summary.netProfit.toLocaleString("en-IN")} (ROI: ${summary.roiPercent}%)`,
      summary.breakEvenPerQtl > 0
        ? `${t.khata.breakEvenLabel}: ₹${summary.breakEvenPerQtl}/qtl (₹${summary.breakEvenPerKg}/kg)`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="space-y-5">
      <BackButton />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
            <BookOpenText className="h-3.5 w-3.5" />
            <span>{t.nav.khata}</span>
          </div>
          <h1 className="mt-2 text-xl font-extrabold text-[#064E3B] dark:text-emerald-300 sm:text-2xl">
            {t.khata.title}
          </h1>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
            {t.khata.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={khataLoading}
            onClick={() => void refreshKhata(true)}
            className="glass-pill inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${khataLoading ? "animate-spin" : ""}`}
            />
            <span>{t.common.refresh}</span>
          </button>

          <button
            type="button"
            disabled={filteredEntries.length === 0}
            onClick={handleExportCsv}
            className="glass-pill inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#064E3B] disabled:opacity-50 dark:text-emerald-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.khata.exportCsvBtn}</span>
          </button>

          <button
            type="button"
            disabled={filteredEntries.length === 0}
            onClick={handleWhatsAppShare}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#064E3B] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#043b2d] disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{t.khata.whatsappSummaryBtn}</span>
          </button>
        </div>
      </div>

      {khataError && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-2.5 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200">
          {khataError}
        </div>
      )}

      {/* Season Financial Summary KPI Row (2x2 mobile, 4-col desktop) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="agri-glass-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
              {t.khata.totalSpent}
            </span>
            <span className="rounded-xl bg-amber-500/15 p-1.5 text-[#D97706] dark:text-amber-300">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-900 dark:text-slate-50 sm:text-2xl">
            ₹{summary.totalSpent.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {filteredEntries.filter((e) => e.type === "expense").length}{" "}
            {t.khata.expensesTab}
          </p>
        </div>

        <div className="agri-glass-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
              {t.khata.totalRevenue}
            </span>
            <span className="rounded-xl bg-emerald-500/15 p-1.5 text-emerald-700 dark:text-emerald-300">
              <ArrowDownRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-lg font-black text-emerald-700 dark:text-emerald-300 sm:text-2xl">
            ₹{summary.totalRevenue.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {summary.totalSoldQtl > 0
              ? `${summary.totalSoldQtl} ${t.common.quintals}`
              : `${filteredEntries.filter((e) => e.type === "sale").length} ${t.khata.salesTab}`}
          </p>
        </div>

        <div className="agri-glass-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
              {t.khata.netProfit}
            </span>
            <span
              className={`rounded-xl p-1.5 ${
                summary.netProfit >= 0
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              }`}
            >
              {summary.netProfit >= 0 ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
            </span>
          </div>
          <p
            className={`mt-2 text-lg font-black sm:text-2xl ${
              summary.netProfit >= 0
                ? "text-[#064E3B] dark:text-emerald-300"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {summary.netProfit >= 0 ? "+" : "-"}₹
            {Math.abs(summary.netProfit).toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {t.khata.roiLabel}: {summary.roiPercent}%
          </p>
        </div>

        <div className="agri-glass-card p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
              {t.khata.breakEvenLabel}
            </span>
            <span className="rounded-xl bg-sky-500/15 p-1.5 text-sky-700 dark:text-sky-300">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-lg font-black text-slate-900 dark:text-slate-50 sm:text-2xl">
            {summary.breakEvenPerQtl > 0
              ? `₹${summary.breakEvenPerQtl.toLocaleString("en-IN")}`
              : "—"}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {summary.breakEvenPerQtl > 0
              ? `/qtl • ₹${summary.breakEvenPerKg}/kg`
              : t.khata.logSaleForBreakEven}
          </p>
        </div>
      </div>

      {/* Crop-Wise P&L Breakdown Strip */}
      {summary.cropBreakdown.length > 0 && (
        <div className="agri-glass-card space-y-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              <Sprout className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.khata.cropBreakdownTitle}</span>
            </h2>
            {cropFilter !== "all" && (
              <button
                type="button"
                onClick={() => setCropFilter("all")}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] dark:text-emerald-300"
              >
                <X className="h-3 w-3" />
                <span>{t.khata.allCropsFilter}</span>
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pr-4 pb-1">
            {summary.cropBreakdown.map((c) => {
              const selected =
                cropFilter.toLowerCase() === c.crop.toLowerCase();
              const isPos = c.net >= 0;
              return (
                <button
                  key={c.crop}
                  type="button"
                  onClick={() =>
                    setCropFilter((prev) =>
                      prev.toLowerCase() === c.crop.toLowerCase() ? "all" : c.crop
                    )
                  }
                  className={`min-w-[190px] shrink-0 rounded-2xl border p-3 text-left transition-[transform,opacity,background-color,border-color,color] duration-200 active:scale-[0.98] ${
                    selected
                      ? "border-emerald-600 bg-emerald-500/12 ring-2 ring-emerald-500/25 dark:border-emerald-400 dark:bg-emerald-500/15"
                      : "border-slate-200/80 bg-white/80 hover:border-emerald-400/50 dark:border-white/[0.12] dark:bg-[#17231C]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50">
                      {c.crop}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                        isPos
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {isPos ? "+" : "-"}₹{Math.abs(c.net).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="rounded-lg bg-slate-100/80 px-2 py-1 dark:bg-white/[0.05]">
                      <span className="block text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                        {t.khata.spentShort}
                      </span>
                      <span className="font-extrabold text-amber-700 dark:text-amber-300">
                        ₹{c.spent.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-100/80 px-2 py-1 dark:bg-white/[0.05]">
                      <span className="block text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                        {t.khata.revShort}
                      </span>
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                        ₹{c.revenue.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                  {c.breakEvenQtl > 0 && (
                    <p className="mt-1.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      {t.khata.breakEvenLabel}: ₹{c.breakEvenQtl}/qtl • ₹{c.breakEvenKg}/kg
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Spending Breakdown Bar + Icon Chips */}
      {summary.categoryBreakdown.length > 0 && (
        <div className="agri-glass-card space-y-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              {t.khata.spendingBreakdownTitle}
            </h2>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              ₹{summary.totalSpent.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
            {summary.categoryBreakdown.map((cat) => (
              <div
                key={cat.id}
                title={`${t.khata[`cat_${cat.id}`]}: ₹${cat.amount.toLocaleString("en-IN")} (${cat.percent}%)`}
                style={{ width: `${Math.max(3, cat.percent)}%` }}
                className={`h-full transition-opacity duration-200 ${cat.barClass}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-0.5">
            {summary.categoryBreakdown.map((cat) => {
              const Icon = cat.icon;
              return (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-slate-200"
                >
                  <span className={`rounded-full p-0.5 ${cat.badgeBg}`}>
                    <Icon className="h-3 w-3" />
                  </span>
                  <span>{t.khata[`cat_${cat.id}`]}:</span>
                  <span>₹{cat.amount.toLocaleString("en-IN")}</span>
                  <span className="text-[10px] opacity-70">({cat.percent}%)</span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Split: Add / Edit Entry Form + Filtered Ledger */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Quick Add / Edit Entry */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className={`agri-glass-card relative space-y-4 overflow-hidden p-4 sm:p-5 lg:col-span-5 ${
            editingEntryId
              ? "ring-2 ring-emerald-500/45 dark:ring-emerald-400/40"
              : ""
          }`}
        >
          <WheatStalkFlourish className="pointer-events-none absolute -bottom-3 -right-3 h-28 w-24 text-emerald-700 opacity-10 dark:text-emerald-400" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-50">
              {editingEntryId ? t.khata.editEntryTitle : t.khata.quickAddTitle}
            </h2>
            {editingEntryId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-300/70 dark:bg-white/[0.1] dark:text-slate-200"
              >
                <X className="h-3 w-3" />
                <span>{t.khata.cancelEditBtn}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold text-[#064E3B] dark:text-emerald-300">
                <Sprout className="h-3 w-3" />
                {defaultCropName}
              </span>
            )}
          </div>

          {/* Toggle Expense (-) / Harvest Sale (+) */}
          <div className="relative z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-emerald-950/10 bg-slate-100/90 p-1 dark:border-white/[0.12] dark:bg-[#17231C]">
            <button
              type="button"
              onClick={() => {
                setEntryType("expense");
                if (!editingEntryId) setAmountEditedManually(false);
              }}
              className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition-[transform,opacity,background-color,border-color,color] duration-200 ${
                entryType === "expense"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              {t.khata.addExpenseBtn} (-)
            </button>
            <button
              type="button"
              onClick={() => {
                setEntryType("sale");
                if (!editingEntryId) setAmountEditedManually(false);
              }}
              className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition-[transform,opacity,background-color,border-color,color] duration-200 ${
                entryType === "sale"
                  ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                  : "text-slate-700 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              {t.khata.addSaleBtn} (+)
            </button>
          </div>

          {/* Crop Tag */}
          <div className="relative z-10">
            <label
              htmlFor="khata-crop"
              className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              {t.khata.cropLabel}
            </label>
            <SmartAutocompleteInput
              id="khata-crop"
              value={cropName}
              onChange={setCropName}
              onSelectSuggestion={(item) => setCropName(item.value)}
              getSuggestions={(q) => getCropSuggestions(q, 8)}
              placeholder={t.khata.cropLabel}
              ariaLabel={t.khata.cropLabel}
              className="mt-1"
              inputClassName="min-h-[42px] rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 sm:text-sm"
            />
            <div className="no-scrollbar mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {cropPresets.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCropName(c)}
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                    cropName === c
                      ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/12 dark:bg-[#17231C] dark:text-slate-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {entryType === "expense" ? (
            <div className="relative z-10">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t.khata.categoryLabel}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {EXPENSE_CATEGORIES.map((c) => {
                  const active = category === c.id;
                  const Icon = c.icon;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        active
                          ? "bg-[#064E3B] text-white shadow-xs dark:bg-emerald-600"
                          : "border border-slate-200/80 bg-white text-slate-700 hover:bg-emerald-50 dark:border-white/12 dark:bg-[#17231C] dark:text-slate-200"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{t.khata[`cat_${c.id}`]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-3 gap-2">
              <div>
                <label
                  htmlFor="khata-qty"
                  className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  {t.khata.quantityLabel}
                </label>
                <input
                  id="khata-qty"
                  type="number"
                  min={0}
                  step={0.5}
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    setAmountEditedManually(false);
                  }}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="khata-unit"
                  className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  {t.khata.unitLabel}
                </label>
                <select
                  id="khata-unit"
                  value={quantityUnit}
                  onChange={(e) => {
                    setQuantityUnit(e.target.value as KhataQuantityUnit);
                    setAmountEditedManually(false);
                  }}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:bg-[#17231C] dark:text-slate-100"
                >
                  <option value="qtl" className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100">
                    {t.common.quintals}
                  </option>
                  <option value="kg" className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100">
                    Kg
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="khata-rate"
                  className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  {t.khata.rateLabel}
                </label>
                <input
                  id="khata-rate"
                  type="number"
                  min={0}
                  step={10}
                  value={ratePerUnit}
                  onChange={(e) => {
                    setRatePerUnit(e.target.value);
                    setAmountEditedManually(false);
                  }}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-bold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 sm:text-sm"
                />
              </div>
            </div>
          )}

          <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="khata-amount"
                className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                {t.khata.amountLabel} (₹)
              </label>
              <div className="relative mt-1">
                <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="khata-amount"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={
                    entryType === "sale" && !amountEditedManually
                      ? String(computedSaleAmount || "")
                      : manualAmount
                  }
                  onChange={(e) => {
                    setAmountEditedManually(true);
                    setManualAmount(e.target.value);
                  }}
                  placeholder="1500"
                  className="min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] py-2 pl-8 pr-3 text-base font-extrabold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="khata-date"
                className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                {t.khata.dateLabel}
              </label>
              <input
                id="khata-date"
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-semibold text-[var(--input-text)] focus:border-[#064E3B] focus:outline-none dark:border-white/15 sm:text-sm"
              />
            </div>
          </div>

          <div className="relative z-10">
            <label
              htmlFor="khata-note"
              className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              {t.khata.noteLabel}
            </label>
            <input
              id="khata-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.khata.notePlaceholder}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-emerald-950/15 bg-[var(--input-bg)] px-3 py-2 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 focus:border-[#064E3B] focus:outline-none dark:border-white/15 dark:placeholder:text-slate-500 sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="relative z-10 inline-flex min-h-[44px] w-full min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#064E3B] to-teal-700 px-3 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60 dark:from-emerald-600 dark:to-teal-600"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            ) : editingEntryId ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <Plus className="h-4 w-4 shrink-0" />
            )}
            <span className="min-w-0 truncate">
              {editingEntryId
                ? t.khata.saveChangesBtn
                : entryType === "expense"
                  ? t.khata.addExpenseBtn
                  : t.khata.addSaleBtn}
            </span>
          </button>
        </form>

        {/* Right: Ledger Entries & Filters */}
        <section className="agri-glass-card flex flex-col space-y-3.5 p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-slate-50">
              <Filter className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t.khata.ledgerTitle}</span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-[#064E3B] dark:text-emerald-300">
                {filteredEntries.length}
              </span>
            </h2>

            <div className="inline-flex rounded-full border border-slate-200/80 bg-slate-100/90 p-0.5 dark:border-white/[0.12] dark:bg-[#17231C]">
              {(
                [
                  { id: "all", label: t.khata.allTab },
                  { id: "expense", label: t.khata.expensesTab },
                  { id: "sale", label: t.khata.salesTab },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                    typeFilter === tab.id
                      ? "bg-[#064E3B] text-white dark:bg-emerald-600"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cropping Season Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {(
              [
                { id: "all", label: t.khata.seasonAll },
                { id: "kharif", label: t.khata.seasonKharif },
                { id: "rabi", label: t.khata.seasonRabi },
                { id: "zaid", label: t.khata.seasonZaid },
              ] as const
            ).map((season) => (
              <button
                key={season.id}
                type="button"
                onClick={() => setSeasonFilter(season.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  seasonFilter === season.id
                    ? "bg-emerald-600 text-white shadow-xs dark:bg-emerald-500"
                    : "border border-slate-200/80 bg-white/80 text-slate-700 hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-slate-200"
                }`}
              >
                {season.label}
              </button>
            ))}
          </div>

          {/* Search, Crop & Date Filters */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.khata.searchPlaceholder}
                className="min-h-[38px] w-full rounded-xl border border-slate-200/80 bg-[var(--input-bg)] py-1.5 pl-8 pr-2.5 text-base font-medium text-[var(--input-text)] placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.12] sm:text-xs"
              />
            </div>

            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              aria-label={t.khata.cropLabel}
              className="min-h-[38px] w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-white/[0.12] dark:bg-[#17231C] dark:text-slate-100"
            >
              <option value="all" className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100">
                {t.khata.allCropsFilter}
              </option>
              {uniqueCropsInLedger.map((c) => (
                <option key={c} value={c} className="bg-white text-slate-900 dark:bg-[#17231C] dark:text-slate-100">
                  {c}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              className="min-h-[38px] w-full rounded-xl border border-slate-200/80 bg-[var(--input-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--input-text)] focus:border-emerald-500 focus:outline-none dark:border-white/[0.12]"
            />

            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              className="min-h-[38px] w-full rounded-xl border border-slate-200/80 bg-[var(--input-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--input-text)] focus:border-emerald-500 focus:outline-none dark:border-white/[0.12]"
            />
          </div>

          {/* Entries List */}
          {khataLoading && khataEntries.length === 0 ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="shimmer-skeleton h-16 w-full rounded-2xl" />
              ))}
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 py-10 text-center dark:border-white/[0.12]">
              <BookOpenText className="h-8 w-8 text-emerald-600/70 dark:text-emerald-400/70" />
              <p className="mt-2.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                {t.khata.emptyTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                {t.khata.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="agri-thin-scrollbar max-h-[520px] space-y-2 overflow-y-auto pr-1">
              {visibleEntries.map((entry: FarmKhataEntry) => {
                const isSale = entry.type === "sale";
                const catMeta = entry.category
                  ? CATEGORY_MAP.get(entry.category)
                  : undefined;
                const CatIcon = isSale
                  ? ArrowDownRight
                  : catMeta?.icon ?? ArrowUpRight;
                const isEditing = editingEntryId === entry.id;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_76px] ${
                      isEditing
                        ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-950/35"
                        : "border-slate-200/80 bg-white/85 hover:border-emerald-400/50 dark:border-white/[0.12] dark:bg-[#17231C]"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isSale
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : catMeta?.badgeBg ??
                              "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        <CatIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50 sm:text-sm">
                            {entry.crop}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isSale
                                ? "bg-emerald-500/12 text-[#064E3B] dark:text-emerald-300"
                                : "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                            }`}
                          >
                            {isSale
                              ? t.khata.salesTab
                              : entry.category
                                ? t.khata[`cat_${entry.category}`]
                                : t.khata.expensesTab}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {entry.entryDate}
                          {entry.quantity && entry.ratePerUnit
                            ? ` • ${entry.quantity} ${entry.quantityUnit || "qtl"} × ₹${entry.ratePerUnit}`
                            : ""}
                          {entry.note ? ` • ${entry.note}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`text-sm font-black sm:text-base ${
                          isSale
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {isSale ? "+" : "-"}₹
                        {Math.round(entry.amount).toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(entry)}
                        aria-label={t.khata.editEntryBtn}
                        title={t.khata.editEntryBtn}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-emerald-50 hover:text-[#064E3B] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-emerald-300"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingEntryId === entry.id) resetForm();
                          void deleteKhataEntry(entry.id);
                          showToast(t.khata.entryDeletedToast, "info");
                        }}
                        aria-label={t.scanner.deleteScan}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {!showAllEntries && filteredEntries.length > visibleEntries.length && (
                <button
                  type="button"
                  onClick={() => setShowAllEntries(true)}
                  className="mt-2 inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border border-emerald-950/12 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#064E3B] transition-colors hover:bg-emerald-50 dark:border-white/[0.12] dark:bg-[#17231C] dark:text-emerald-300 dark:hover:bg-white/[0.08]"
                >
                  {language === "hi"
                    ? `और ${filteredEntries.length - visibleEntries.length} प्रविष्टियाँ दिखाएं`
                    : language === "bn"
                      ? `আরও ${filteredEntries.length - visibleEntries.length}টি এন্ট্রি দেখুন`
                      : `Show ${filteredEntries.length - visibleEntries.length} more entries`}
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
