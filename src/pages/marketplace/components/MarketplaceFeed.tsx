import { MutableRefObject } from "react";
import { Search, AlertCircle, Clock } from "lucide-react";
import ActivityCard, {
  ActivitySummary,
} from "@/components/activities/ActivityCard";
import ActivityCardSkeleton from "@/components/activities/ActivityCardSkeleton";
import ServerWakeupMessage from "@/components/ui/ServerWakeupMessage";
import EmptyMarketplace from "./EmptyMarketplace";
import { useCategorizedActivities } from "@/hooks/useCategorizedActivities";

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
  recommendedActivities,
  trendingActivities,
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
      {/* 1. Recommended For You */}
      {recommendedActivities && recommendedActivities.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center justify-between px-2 mb-4">
            <h4 className="text-sm font-black text-text-primary uppercase tracking-tight">
              Recommended For You
            </h4>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 px-2 custom-scrollbar snap-x snap-mandatory">
            {recommendedActivities.map((activity) => (
              <div
                key={activity.id}
                className="min-w-[280px] w-[85%] max-w-[320px] shrink-0 snap-center"
              >
                <ActivityCard
                  ref={(el) => {
                    cardRefs.current[activity.id] = el;
                  }}
                  activity={activity}
                  isActive={
                    activeActivityId === activity.id ||
                    hoveredActivityId === activity.id
                  }
                  onHover={onHoverActivity}
                  onClick={onCardClick}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Need Players Now */}
      {urgentActivities.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 px-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-reliability-amber animate-pulse" />
            <h4 className="text-[11px] font-black text-reliability-amber uppercase tracking-widest">
              Need Players Now
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {urgentActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                ref={(el) => {
                  cardRefs.current[activity.id] = el;
                }}
                activity={activity}
                isActive={
                  activeActivityId === activity.id ||
                  hoveredActivityId === activity.id
                }
                onHover={onHoverActivity}
                onClick={onCardClick}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. Starting Soon */}
      {startingSoonActivities.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 px-2 mb-4">
            <Clock size={14} className="text-primary" />
            <h4 className="text-[11px] font-black text-primary uppercase tracking-widest">
              Starting Soon
            </h4>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {startingSoonActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                ref={(el) => {
                  cardRefs.current[activity.id] = el;
                }}
                activity={activity}
                isActive={
                  activeActivityId === activity.id ||
                  hoveredActivityId === activity.id
                }
                onHover={onHoverActivity}
                onClick={onCardClick}
              />
            ))}
          </div>
        </div>
      )}

      {/* 4. Trending This Week */}
      {trendingActivities && trendingActivities.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center justify-between px-2 mb-4">
            <h4 className="text-sm font-black text-text-primary uppercase tracking-tight">
              Trending This Week
            </h4>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 px-2 custom-scrollbar snap-x snap-mandatory">
            {trendingActivities.map((activity) => (
              <div
                key={activity.id}
                className="min-w-[280px] w-[85%] max-w-[320px] shrink-0 snap-center"
              >
                <ActivityCard
                  ref={(el) => {
                    cardRefs.current[activity.id] = el;
                  }}
                  activity={activity}
                  isActive={
                    activeActivityId === activity.id ||
                    hoveredActivityId === activity.id
                  }
                  onHover={onHoverActivity}
                  onClick={onCardClick}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Nearby Activities */}
      <div className="flex items-center justify-between px-2 mb-4">
        <p className="text-[9px] font-black text-text-secondary uppercase tracking-[0.2em]">
          Nearby Activities
        </p>
        {queryParam && (
          <p className="text-[9px] font-bold text-primary uppercase italic">
            "{queryParam}"
          </p>
        )}
      </div>

      {generalActivities.length > 0 && (
        <div className="grid grid-cols-1 gap-6">
          {generalActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              ref={(el) => {
                cardRefs.current[activity.id] = el;
              }}
              activity={activity}
              isActive={
                activeActivityId === activity.id ||
                hoveredActivityId === activity.id
              }
              onHover={onHoverActivity}
              onClick={onCardClick}
            />
          ))}
        </div>
      )}

      <div className="h-20" />
    </>
  );
}
