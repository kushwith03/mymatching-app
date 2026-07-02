import { MutableRefObject } from "react";
import ActivityCard, { ActivitySummary } from "@/components/activities/ActivityCard";

interface RecommendedActivitiesProps {
  activities: ActivitySummary[];
  activeActivityId: string | null;
  hoveredActivityId: string | null;
  onHoverActivity: (id: string | null) => void;
  onCardClick: (id: string) => void;
  cardRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

export function RecommendedActivities({
  activities,
  activeActivityId,
  hoveredActivityId,
  onHoverActivity,
  onCardClick,
  cardRefs,
}: RecommendedActivitiesProps) {
  if (!activities || activities.length === 0) return null;

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between px-2 mb-4">
        <h4 className="text-sm font-black text-text-primary uppercase tracking-tight">
          Recommended For You
        </h4>
      </div>
      <div className="flex overflow-x-auto gap-4 pb-4 px-2 custom-scrollbar snap-x snap-mandatory">
        {activities.map((activity) => (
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
  );
}
