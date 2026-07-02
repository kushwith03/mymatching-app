import { MutableRefObject } from "react";
import { Search, AlertCircle } from "lucide-react";
import { ActivitySummary } from "@/components/activities/ActivityCard";
import ActivityCardSkeleton from "@/components/activities/ActivityCardSkeleton";
import ServerWakeupMessage from "@/components/ui/ServerWakeupMessage";
import EmptyMarketplace from "./EmptyMarketplace";
import { useCategorizedActivities } from "@/features/activities/hooks/useCategorizedActivities";
import { RecommendedActivities } from "./RecommendedActivities";
import { UrgentActivities } from "./UrgentActivities";
import { StartingSoonActivities } from "./StartingSoonActivities";
import { TrendingActivities } from "./TrendingActivities";
import { NearbyActivities } from "./NearbyActivities";

interface MarketplaceFeedProps {
  isLoading: boolean;
  error: Error | null;
  activities: ActivitySummary[];
  queryParam: string;
  activeActivityId: string | null;
  hoveredActivityId: string | null;
  onHoverActivity: (id: string | null) => void;
  onCardClick: (id: string) => void;
  cardRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  onRefetch: () => void;
  onClearSearch: () => void;
  currentLat?: number;
  currentLng?: number;
  currentRadius?: number;
  recommendedActivities?: ActivitySummary[];
  trendingActivities?: ActivitySummary[];
}

export default function MarketplaceFeed({
  isLoading,
  error,
  activities,
  queryParam,
  activeActivityId,
  hoveredActivityId,
  onHoverActivity,
  onCardClick,
  cardRefs,
  onRefetch,
  onClearSearch,
  currentLat,
  currentLng,
  currentRadius,
  recommendedActivities = [],
  trendingActivities = [],
}: MarketplaceFeedProps) {
  const { urgentActivities, startingSoonActivities, generalActivities } =
    useCategorizedActivities(activities);

  if (isLoading) {
    return (
      <div className="space-y-6 relative">
        <ServerWakeupMessage />
        {[1, 2, 3].map((i) => (
          <div key={i} className={i > 1 ? "opacity-50" : ""}>
            <ActivityCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6">
        <div className="bg-white p-12 rounded-3xl shadow-xl shadow-black/[0.03] border border-[#E5E7EB] text-center space-y-6 max-w-sm w-full animate-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-400">
            <AlertCircle size={40} />
          </div>
          <div className="space-y-2">
            <h4 className="text-xl font-bold text-gray-900 uppercase tracking-tight">
              Connection Failed
            </h4>
            <p className="text-[10px] text-gray-500 font-bold leading-relaxed uppercase tracking-widest">
              Please contact the developer.
            </p>
          </div>
          <button
            onClick={onRefetch}
            className="inline-block bg-red-50 text-red-600 px-10 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-all shadow-xl shadow-red-500/10"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (activities.length === 0) {
    if (queryParam) {
      return (
        <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-in fade-in duration-700 px-10">
          <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center shadow-elevation-1 border border-surface-dim">
            <Search size={28} className="text-surface-dim" />
          </div>
          <div className="space-y-2">
            <p className="text-xl font-semibold text-text-primary tracking-tight">
              No results
            </p>
            <p className="text-sm text-text-secondary leading-relaxed max-w-[240px] mx-auto opacity-80">
              We couldn't find anything matching "{queryParam}".
            </p>
          </div>
          <button
            onClick={onClearSearch}
            className="text-sm font-medium text-primary hover:underline"
          >
            Clear Search
          </button>
        </div>
      );
    }

    return (
      <EmptyMarketplace
        currentLat={currentLat}
        currentLng={currentLng}
        currentRadius={currentRadius}
      />
    );
  }

  return (
    <>
      <RecommendedActivities
        activities={recommendedActivities}
        activeActivityId={activeActivityId}
        hoveredActivityId={hoveredActivityId}
        onHoverActivity={onHoverActivity}
        onCardClick={onCardClick}
        cardRefs={cardRefs}
      />

      <UrgentActivities
        activities={urgentActivities}
        activeActivityId={activeActivityId}
        hoveredActivityId={hoveredActivityId}
        onHoverActivity={onHoverActivity}
        onCardClick={onCardClick}
        cardRefs={cardRefs}
      />

      <StartingSoonActivities
        activities={startingSoonActivities}
        activeActivityId={activeActivityId}
        hoveredActivityId={hoveredActivityId}
        onHoverActivity={onHoverActivity}
        onCardClick={onCardClick}
        cardRefs={cardRefs}
      />

      <TrendingActivities
        activities={trendingActivities}
        activeActivityId={activeActivityId}
        hoveredActivityId={hoveredActivityId}
        onHoverActivity={onHoverActivity}
        onCardClick={onCardClick}
        cardRefs={cardRefs}
      />

      <NearbyActivities
        activities={generalActivities}
        activeActivityId={activeActivityId}
        hoveredActivityId={hoveredActivityId}
        onHoverActivity={onHoverActivity}
        onCardClick={onCardClick}
        cardRefs={cardRefs}
      />
    </>
  );
}
