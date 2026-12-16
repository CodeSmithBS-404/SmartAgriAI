"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { AgriRippleLoader } from "@/components/AgriRippleLoader";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { useApp, type AuthUser } from "@/context/AppContext";
import { prewarmTopTabsIdle } from "@/lib/prewarmTabs";

const TabViewFallback = () => <AgriRippleLoader variant="section" />;

const LeafScannerView = dynamic(
  () =>
    import("@/components/scanner/LeafScannerView").then(
      (m) => m.LeafScannerView
    ),
  { loading: TabViewFallback }
);

const CropAdvisorView = dynamic(
  () =>
    import("@/components/advisor/CropAdvisorView").then(
      (m) => m.CropAdvisorView
    ),
  { loading: TabViewFallback }
);

const AgronomistChatView = dynamic(
  () =>
    import("@/components/chat/AgronomistChatView").then(
      (m) => m.AgronomistChatView
    ),
  { loading: TabViewFallback }
);

const MarketPricesView = dynamic(
  () =>
    import("@/components/market/MarketPricesView").then(
      (m) => m.MarketPricesView
    ),
  { loading: TabViewFallback }
);

const PostHarvestStorageView = dynamic(
  () =>
    import("@/components/storage/PostHarvestStorageView").then(
      (m) => m.PostHarvestStorageView
    ),
  { loading: TabViewFallback }
);

const HistoryProfileView = dynamic(
  () =>
    import("@/components/history/HistoryProfileView").then(
      (m) => m.HistoryProfileView
    ),
  { loading: TabViewFallback }
);

const SuggestionsView = dynamic(
  () =>
    import("@/components/suggestions/SuggestionsView").then(
      (m) => m.SuggestionsView
    ),
  { loading: TabViewFallback }
);

const FarmKhataView = dynamic(
  () =>
    import("@/components/khata/FarmKhataView").then((m) => m.FarmKhataView),
  { loading: TabViewFallback }
);

export function HomeClient({ initialUser }: { initialUser: AuthUser }) {
  const {
    activeTab,
    authLoading,
    authUser,
    isBootReady,
    setInitialAuthUser,
  } = useApp();

  React.useEffect(() => {
    setInitialAuthUser(initialUser);
  }, [initialUser, setInitialAuthUser]);

  React.useEffect(() => {
    if (!authLoading && !authUser) {
      window.location.replace("/login");
    }
  }, [authLoading, authUser]);

  useEffect(() => {
    if (!isBootReady) return;
    return prewarmTopTabsIdle();
  }, [isBootReady]);

  if (!authUser) {
    return null;
  }

  return (
    <div
      className={`transition-opacity duration-[280ms] ease-[var(--ease-buttery)] ${
        isBootReady ? "opacity-100" : "opacity-0"
      }`}
    >
      <AppShell>
        {activeTab === "dashboard" && <DashboardView />}
        {activeTab === "scanner" && <LeafScannerView />}
        {activeTab === "advisor" && <CropAdvisorView />}
        {activeTab === "chat" && <AgronomistChatView />}
        {activeTab === "market" && <MarketPricesView />}
        {activeTab === "storage" && <PostHarvestStorageView />}
        {activeTab === "suggestions" && <SuggestionsView />}
        {activeTab === "khata" && <FarmKhataView />}
        {activeTab === "history" && <HistoryProfileView />}
      </AppShell>
    </div>
  );
}
