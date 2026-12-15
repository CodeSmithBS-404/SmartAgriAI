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

const FarmKhataView = dynamic(
  () =>
    import("@/components/khata/FarmKhataView").then((m) => m.FarmKhataView),
  { loading: () => <TabViewSkeleton /> }
);

export function HomeClient({ initialUser }: { initialUser: AuthUser }) {
  const { activeTab, authLoading, authUser, setInitialAuthUser } = useApp();

  React.useEffect(() => {
    setInitialAuthUser(initialUser);
  }, [initialUser, setInitialAuthUser]);

  React.useEffect(() => {
    if (!authLoading && !authUser) {
      window.location.replace("/login");
    }
  }, [authLoading, authUser]);

  if (authLoading || !authUser) {
    return (
      <div
        className="flex min-h-[100dvh] items-center justify-center bg-[#E8F3EC] px-4 dark:bg-[#0B151E]"
        aria-busy="true"
        aria-label="Loading workspace"
      >
        <div className="w-full max-w-5xl space-y-5">
          <div className="agri-glass-card space-y-3 p-6">
            <div className="shimmer-skeleton h-7 w-48 rounded-lg" />
            <div className="shimmer-skeleton h-4 w-72 max-w-full rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="agri-glass-card space-y-3 p-4">
                <div className="shimmer-skeleton h-4 w-24 rounded-md" />
                <div className="shimmer-skeleton h-8 w-20 rounded-lg" />
                <div className="shimmer-skeleton h-3 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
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
  );
}
