"use client";

import React from "react";
import dynamic from "next/dynamic";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { useApp, type AuthUser } from "@/context/AppContext";

function TabViewSkeleton() {
  return (
    <div className="space-y-5">
      <div className="agri-glass-card space-y-3 p-5">
        <div className="shimmer-skeleton h-7 w-1/3 rounded-lg" />
        <div className="shimmer-skeleton h-4 w-2/3 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        <div className="agri-glass-card space-y-3 p-5 md:col-span-5">
          <div className="shimmer-skeleton h-44 w-full rounded-xl" />
          <div className="shimmer-skeleton h-11 w-full rounded-full" />
        </div>
        <div className="agri-glass-card space-y-3 p-5 md:col-span-7">
          <div className="shimmer-skeleton h-8 w-1/2 rounded-lg" />
          <div className="shimmer-skeleton h-52 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

const LeafScannerView = dynamic(
  () =>
    import("@/components/scanner/LeafScannerView").then(
      (m) => m.LeafScannerView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const CropAdvisorView = dynamic(
  () =>
    import("@/components/advisor/CropAdvisorView").then(
      (m) => m.CropAdvisorView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const AgronomistChatView = dynamic(
  () =>
    import("@/components/chat/AgronomistChatView").then(
      (m) => m.AgronomistChatView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const MarketPricesView = dynamic(
  () =>
    import("@/components/market/MarketPricesView").then(
      (m) => m.MarketPricesView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const PostHarvestStorageView = dynamic(
  () =>
    import("@/components/storage/PostHarvestStorageView").then(
      (m) => m.PostHarvestStorageView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const HistoryProfileView = dynamic(
  () =>
    import("@/components/history/HistoryProfileView").then(
      (m) => m.HistoryProfileView
    ),
  { loading: () => <TabViewSkeleton /> }
);

const SuggestionsView = dynamic(
  () =>
    import("@/components/suggestions/SuggestionsView").then(
      (m) => m.SuggestionsView
    ),
  { loading: () => <TabViewSkeleton /> }
);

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
      {activeTab === "suggestions" && <SuggestionsView />}
      {activeTab === "history" && <HistoryProfileView />}
    </AppShell>
  );
}
