import { Link } from "react-router-dom";
import { Calendar, ChevronRight, Plus } from "lucide-react";

interface GroupActivitiesListProps {
  groupId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activities: any[] | undefined;
  isLoading: boolean;
  isUserMember: boolean;
}

export default function GroupActivitiesList({
  groupId,
  activities,
  isLoading,
  isUserMember,
}: GroupActivitiesListProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Linked Activities</h2>
        {isUserMember && (
          <Link
            to={`/activities/create?groupId=${groupId}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#064E3B] text-[#064E3B] font-semibold rounded-xl text-xs hover:bg-[#064E3B]/5 transition-all"
          >
            <Plus size={14} />
            <span>Host Activity in Group</span>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="bg-white border border-gray-100 rounded-2xl h-40 animate-pulse"
            />
          ))}
        </div>
      ) : activities && activities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activities.map((activity: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => {
            const startTime = new Date(activity.start_time);
            return (
              <Link
                key={activity.id}
                to={`/activities/${activity.id}`}
                className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-[#064E3B]/20 shadow-sm hover:shadow transition-all flex justify-between items-center group"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors leading-tight">
                      {activity.title}
                    </h3>
                    {activity.is_urgent && (
                      <span className="px-1.5 py-0.5 bg-red-50 border border-red-100 text-red-600 text-[8px] font-black rounded-md uppercase tracking-wider">
                        Urgent
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 font-medium">
                    {startTime.toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    at{" "}
                    {startTime.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-bold uppercase tracking-wider">
                    {activity.category}
                  </span>
                </div>

                <div className="w-8 h-8 rounded-full bg-[#064E3B]/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight size={16} className="text-[#064E3B]" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-2xl">
          <Calendar size={36} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-sm font-bold text-gray-700">
            No activities scheduled
          </h3>
          <p className="text-xs text-gray-400 mt-1 mb-5">
            Be the first to host an activity for this group.
          </p>
          {isUserMember && (
            <Link
              to={`/activities/create?groupId=${groupId}`}
              className="px-4 py-2 bg-[#064E3B] text-white text-xs font-semibold rounded-xl"
            >
              Create Group Activity
            </Link>
          )}
        </div>
      )}
    </div>
  );
}