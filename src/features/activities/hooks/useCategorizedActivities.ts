import { useMemo } from "react";
import { ActivitySummary } from "@/components/activities/ActivityCard";

export function useCategorizedActivities(activities: ActivitySummary[]) {
  return useMemo(() => {
    const isStartingSoon = (a: ActivitySummary) => {
      const start = new Date(a.start_time).getTime();
      const now = Date.now();
      return start > now && start <= now + 24 * 60 * 60 * 1000;
    };

    const urgentActivities = activities.filter((a) => a.is_urgent);
    const startingSoonActivities = activities.filter(
      (a) => !a.is_urgent && isStartingSoon(a),
    );
    const generalActivities = activities.filter(
      (a) => !a.is_urgent && !isStartingSoon(a),
    );

    return {
      urgentActivities,
      startingSoonActivities,
      generalActivities,
    };
  }, [activities]);
}
