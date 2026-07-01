import { useState } from "react";
import { useMyScheduleCounts, useMyScheduleList } from "@/hooks/useMySchedule";
import ScheduleCard from "./components/ScheduleCard";
import { Loader2, Inbox } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MyActivities() {
  const [activeTab, setActiveTab] = useState<
    "upcoming" | "hosting" | "pending" | "past"
  >("upcoming");
  const { data: counts } = useMyScheduleCounts();
  const {
    data: listData,
    isLoading: listLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMyScheduleList(activeTab);

  const tabs = [
    { id: "upcoming", label: "Upcoming", count: counts?.upcoming },
    { id: "hosting", label: "Hosting", count: counts?.hosting },
    { id: "pending", label: "Pending", count: counts?.pending },
    { id: "past", label: "History", count: counts?.past },
  ];

  return (
    <div className="w-full min-h-screen bg-[#fafafa]">
      <header className="px-12 py-10 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">
            My Schedule
          </h1>
          <p className="text-trust-blue font-bold text-xs uppercase tracking-widest opacity-60">
            Manage your commitments and participation
          </p>
        </div>
      </header>

      <div className="p-8 md:p-12 max-w-[1400px] mx-auto space-y-10">
        {/* Tab Navigation */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-3 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all shrink-0 border",
                activeTab === tab.id
                  ? "bg-trust-green text-white border-trust-green shadow-xl shadow-trust-green/20 scale-[1.02]"
                  : "bg-white text-trust-blue border-gray-100 hover:bg-gray-50",
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[9px] font-black",
                    activeTab === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-trust-blue",
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="space-y-8">
          {listLoading && !isFetchingNextPage ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-white border border-gray-100 rounded-xl animate-pulse shadow-sm"
                />
              ))}
            </div>
          ) : (
            <>
              {listData?.pages[0].activities.length > 0 ||
              listData?.pages[0].participations?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {listData?.pages.map((page) =>
                    (page.activities || page.participations || []).map(
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (activity: any) => (
                        <ScheduleCard
                          key={activity.id}
                          activity={activity}
                          tab={activeTab}
                        />
                      ),
                    ),
                  )}
                </div>
              ) : (
                <div className="py-32 bg-white rounded-2xl border border-gray-100 border-dashed text-center space-y-6 shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                    <Inbox className="text-gray-200" size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-lg font-black text-foreground uppercase tracking-tight">
                      Schedule Clear
                    </p>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                      No activities found in this section.
                    </p>
                  </div>
                </div>
              )}

              {hasNextPage && (
                <div className="flex justify-center pt-8">
                  <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="flex items-center gap-3 px-8 py-3 bg-white border border-gray-200 rounded-xl font-black text-xs uppercase tracking-widest hover:border-trust-green transition-all shadow-sm disabled:opacity-50"
                  >
                    {isFetchingNextPage ? (
                      <Loader2 className="animate-spin" size={14} />
                    ) : (
                      "Load More History"
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
