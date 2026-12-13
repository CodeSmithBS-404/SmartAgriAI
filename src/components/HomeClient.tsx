"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { LeafScannerView } from "@/components/scanner/LeafScannerView";
import { CropAdvisorView } from "@/components/advisor/CropAdvisorView";
import { AgronomistChatView } from "@/components/chat/AgronomistChatView";
import { MarketPricesView } from "@/components/market/MarketPricesView";
import { PostHarvestStorageView } from "@/components/storage/PostHarvestStorageView";
import { HistoryProfileView } from "@/components/history/HistoryProfileView";
import { useApp, type AuthUser } from "@/context/AppContext";

export function HomeClient({ initialUser }: { initialUser: AuthUser }) {
  const { activeTab, setInitialAuthUser } = useApp();

  React.useEffect(() => {
    setInitialAuthUser(initialUser);
  }, [initialUser, setInitialAuthUser]);

  return (
    <AppShell>
      {activeTab === "dashboard" && <DashboardView />}
      {activeTab === "scanner" && <LeafScannerView />}
      {activeTab === "advisor" && <CropAdvisorView />}
      {activeTab === "chat" && <AgronomistChatView />}
      {activeTab === "market" && <MarketPricesView />}
      {activeTab === "storage" && <PostHarvestStorageView />}
      {activeTab === "history" && <HistoryProfileView />}
    </AppShell>
  );
}
