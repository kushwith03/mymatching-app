import { MutableRefObject } from "react";
import ActivityCard, { ActivitySummary } from "@/components/activities/ActivityCard";

interface UrgentActivitiesProps {
  activities: ActivitySummary[];
  activeActivityId: string | null;
  hoveredActivityId: string | null;
  onHoverActivity: (id: string | null) => void;
  onCardClick: (id: string) => void;
  cardRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

export function UrgentActivities({
  activities,
  activeActivityId,
  hoveredActivityId,
  onHoverActivity,
  onCardClick,
  cardRefs,
}: UrgentActivitiesProps) {
  if (!activities || activities.length === 0) return null;

  return (
    <div className="mb-10">
      <div className="flex items-center gap-2 px-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-reliability-amber animate-pulse" />
        <h4 className="text-[11px] font-black text-reliability-amber uppercase tracking-widest">
          Need Players Now
        </h4>
      </div>
      <div className="grid grid-cols-1 gap-6">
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
    </div>
  );
}
