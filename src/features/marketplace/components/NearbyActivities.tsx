import { MutableRefObject } from "react";
import ActivityCard, { ActivitySummary } from "@/components/activities/ActivityCard";

interface NearbyActivitiesProps {
  activities: ActivitySummary[];
  activeActivityId: string | null;
  hoveredActivityId: string | null;
  onHoverActivity: (id: string | null) => void;
  onCardClick: (id: string) => void;
  cardRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

export function NearbyActivities({
  activities,
  activeActivityId,
  hoveredActivityId,
  onHoverActivity,
  onCardClick,
  cardRefs,
}: NearbyActivitiesProps) {
  if (!activities || activities.length === 0) return null;

  return (
    <>
      <div className="flex items-center justify-between px-2 mb-4">
        <p className="text-[9px] font-black text-text-secondary uppercase tracking-[0.2em]">
          All Activities
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 pb-20">
        {activities.map((activity) => (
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
    </>
  );
}
