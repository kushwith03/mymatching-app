import { Users, ShieldCheck, Smartphone, MessageSquare } from "lucide-react";

interface HostVettingQueueProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pendingRequests: any[];
  onTransition: (data: { participationId: string; status: string }) => void;
  onOpenVettingChat?: (participationId: string) => void;
}

export default function HostVettingQueue({
  pendingRequests,
  onTransition,
  onOpenVettingChat,
}: HostVettingQueueProps) {
  return (
    <section className="space-y-4 lg:space-y-6">
      <div className="flex items-center gap-3 text-gray-400 px-2">
        <Users size={16} />
        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
          Vetting Queue ({pendingRequests.length})
        </h3>
      </div>

      <div className="space-y-4">
        {pendingRequests.length > 0 ? (
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          pendingRequests.map((p: any) => (
            <div
              key={p.id}
              className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft hover:shadow-soft-lg transition-all flex flex-col gap-6 lg:gap-8 items-stretch"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-gray-50 border-2 border-white shadow-md flex items-center justify-center text-[#064E3B] font-bold text-lg uppercase shrink-0">
                    {p.display_name?.slice(0, 1) || "U"}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm lg:text-base font-bold text-gray-900 uppercase tracking-tight">
                      {p.display_name}
                    </p>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#064E3B]/5 rounded-md border border-[#064E3B]/10">
                      <span className="text-[9px] font-black text-[#064E3B]">
                        Score: {Math.round(p.reliability_score * 200)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-40">
                  <ShieldCheck size={14} className="text-[#064E3B]" />
                  <Smartphone size={14} className="text-[#064E3B]" />
                </div>
              </div>

              <div className="bg-gray-50/50 rounded-2xl p-4 lg:p-6 border border-gray-100">
                <p className="text-[8px] lg:text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 lg:mb-2 text-center lg:text-left">
                  Intent Message
                </p>
                <p className="text-xs lg:text-sm text-gray-600 font-medium italic leading-relaxed text-center lg:text-left">
                  "
                  {p.message ||
                    "No message provided. User is interested in joining."}
                  "
                </p>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={() => onOpenVettingChat && onOpenVettingChat(p.id)}
                  className="w-full py-3 bg-[#064E3B]/10 text-[#064E3B] border border-[#064E3B]/20 rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest hover:bg-[#064E3B]/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare size={14} />
                  Vetting Chat
                </button>
                <div className="flex items-center gap-3 w-full">
                  <button
                    onClick={() =>
                      onTransition({ participationId: p.id, status: "APPROVE" })
                    }
                    className="flex-1 py-3 bg-[#064E3B] text-white rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-lg shadow-[#064E3B]/10 active:scale-95 transition-all"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      onTransition({ participationId: p.id, status: "REJECT" })
                    }
                    className="flex-1 py-3 bg-white text-gray-400 border border-gray-200 rounded-xl font-bold text-[10px] lg:text-xs uppercase tracking-widest hover:text-red-500 active:scale-95 transition-all"
                  >
                    Decline
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 text-center bg-white border border-[#E5E7EB] border-dashed rounded-[24px] lg:rounded-[32px] shadow-sm px-8">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
              The queue is currently empty
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
