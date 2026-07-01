import { Users } from "lucide-react";

interface ActivityAttendeeGridProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  approvedParticipants: any[];
}

export default function ActivityAttendeeGrid({
  approvedParticipants,
}: ActivityAttendeeGridProps) {
  return (
    <div className="space-y-3 lg:space-y-4 pb-12">
      <div className="flex items-center gap-2 text-gray-400 px-1">
        <Users size={16} />
        <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Who's Coming
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-6">
        {approvedParticipants.length > 0 ? (
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          approvedParticipants.map((p: any) => (
            <div
              key={p.id}
              className="bg-white border border-[#E5E7EB] rounded-xl lg:rounded-2xl p-4 flex items-center gap-3 lg:gap-4 shadow-soft hover:border-[#064E3B]/20 transition-all group"
            >
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold text-[10px] shadow-inner border border-gray-100 shrink-0">
                {p.user_display_name?.slice(0, 1) || "U"}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] lg:text-xs font-bold text-gray-900 truncate uppercase">
                  {p.user_display_name}
                </p>
                <p className="text-[8px] lg:text-[9px] font-bold text-[#064E3B] uppercase tracking-wider mt-0.5">
                  Trusted
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-10 lg:py-12 text-center bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] border-dashed">
            <p className="text-[10px] lg:text-xs font-bold text-gray-400 uppercase tracking-widest">
              Be the first to join
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
