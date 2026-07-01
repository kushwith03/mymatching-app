import { CheckCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

interface HostGuestListProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  approvedGuests: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  hostConfirmMutation: any;
}

export default function HostGuestList({
  approvedGuests,
  hostConfirmMutation,
}: HostGuestListProps) {
  return (
    <section className="space-y-4 lg:space-y-6">
      <div className="flex items-center gap-3 text-gray-400 px-2">
        <CheckCircle size={16} />
        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Guest List ({approvedGuests.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 pb-12 lg:pb-0">
        {approvedGuests.map((p: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
          <div
            key={p.id}
            className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-5 lg:p-6 shadow-soft flex items-center justify-between group hover:border-[#064E3B]/20 transition-all"
          >
            <Link
              to={`/profile/${p.username}`}
              className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0"
            >
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold shadow-inner border border-gray-100 shrink-0">
                {p.display_name?.slice(0, 1) || "U"}
              </div>
              <div className="min-w-0">
                <p className="text-xs lg:text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors uppercase truncate">
                  {p.display_name}
                </p>
                <p className="text-[9px] lg:text-[10px] font-bold text-[#064E3B] uppercase tracking-wider mt-0.5 opacity-60">
                  Guest
                </p>
              </div>
            </Link>
            <div className="flex items-center gap-2 shrink-0">
              {p.attendance_status === "CHECKED_IN" ||
              p.attendance_status === "HOST_CONFIRMED" ? (
                <div className="px-3 py-1.5 bg-emerald-50 rounded-lg flex items-center gap-2 border border-emerald-100">
                  <CheckCircle size={14} className="text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">
                    Present
                  </span>
                </div>
              ) : (
                <button
                  onClick={() => hostConfirmMutation.mutate(p.id)}
                  disabled={hostConfirmMutation.isPending}
                  className="px-3 py-1.5 bg-gray-50 hover:bg-[#064E3B]/10 rounded-lg flex items-center gap-2 transition-colors border border-gray-200 hover:border-[#064E3B]/20 group/btn"
                >
                  <ShieldCheck
                    size={14}
                    className="text-gray-400 group-hover/btn:text-[#064E3B] transition-colors"
                  />
                  <span className="text-[10px] font-bold text-gray-500 group-hover/btn:text-[#064E3B] uppercase">
                    Mark Present
                  </span>
                </button>
              )}
            </div>
          </div>
        ))}
        {approvedGuests.length === 0 && (
          <div className="col-span-full py-10 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[24px] lg:rounded-[32px]">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              No guests approved
            </p>
          </div>
        )}
      </div>
    </section>
  );
}