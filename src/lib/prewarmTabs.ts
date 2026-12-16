import type { NavTab } from "@/lib/types";

const prewarmed = new Set<string>();

/** Pre-warm heavy lazy-loaded tab chunks during browser idle time or pointer intent. */
export function prewarmTabChunk(tab: NavTab): void {
  if (typeof window === "undefined" || prewarmed.has(tab)) return;
  prewarmed.add(tab);

  switch (tab) {
    case "market":
      void import("@/components/market/MarketPricesView");
      break;
    case "chat":
      void import("@/components/chat/AgronomistChatView");
      break;
    case "scanner":
      void import("@/components/scanner/LeafScannerView");
      break;
    case "advisor":
      void import("@/components/advisor/CropAdvisorView");
      break;
    case "storage":
      void import("@/components/storage/PostHarvestStorageView");
      break;
    case "suggestions":
      void import("@/components/suggestions/SuggestionsView");
      break;
    case "khata":
      void import("@/components/khata/FarmKhataView");
      break;
    case "history":
      void import("@/components/history/HistoryProfileView");
      break;
    default:
      break;
  }
}

export function prewarmTopTabsIdle(): () => void {
  if (typeof window === "undefined") return () => {};
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  const run = () => {
    prewarmTabChunk("market");
    prewarmTabChunk("chat");
    prewarmTabChunk("scanner");
  };

  if (typeof win.requestIdleCallback === "function") {
    const idleId = win.requestIdleCallback(run, { timeout: 1500 });
    return () => {
      win.cancelIdleCallback?.(idleId);
    };
  }

  const timerId = window.setTimeout(run, 450);
  return () => window.clearTimeout(timerId);
}
