import type { TranslationHelper } from "./translations";
import type { ColdStorageFacility } from "./types";

export interface FacilityStatusDisplay {
  kind: "open" | "closed" | "temp_closed" | "unknown";
  label: string;
  badgeClassName: string;
  showCheckHoursLink: boolean;
}

export function getFacilityStatusDisplay(
  fac: ColdStorageFacility,
  t: TranslationHelper
): FacilityStatusDisplay {
  if (fac.businessStatus === "CLOSED_TEMPORARILY") {
    return {
      kind: "temp_closed",
      label: t.storage.statusTempClosed,
      badgeClassName:
        "bg-amber-50 text-[#D97706] ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800",
      showCheckHoursLink: false,
    };
  }

  if (fac.openNow === true || fac.is24Hours) {
    return {
      kind: "open",
      label: t.storage.statusOpenNow,
      badgeClassName:
        "bg-emerald-50 text-[#064E3B] ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800",
      showCheckHoursLink: false,
    };
  }

  if (fac.openNow === false) {
    return {
      kind: "closed",
      label: t.storage.statusClosedNow,
      badgeClassName:
        "bg-red-50 text-[#DC2626] ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800",
      showCheckHoursLink: false,
    };
  }

  return {
    kind: "unknown",
    label: t.storage.statusCheckHours,
    badgeClassName:
      "bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800",
    showCheckHoursLink: true,
  };
}
