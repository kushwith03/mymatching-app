import React from "react";
import { formatDistanceToNow } from "date-fns";
import { Clock, Sparkles, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface MysteryChallengeInvitationsProps {
  invitations: any[];
  loadingInvites: boolean;
  onRespond: (id: string, action: "ACCEPT" | "DECLINE") => void;
  isResponding: boolean;
}

export const MysteryChallengeInvitations: React.FC<MysteryChallengeInvitationsProps> = ({
  invitations,
  loadingInvites,
  onRespond,
  isResponding,
}) => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-text-primary">
        Pending Invitations
      </h3>
      {loadingInvites ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : !invitations || invitations.length === 0 ? (
        <div className="bg-surface border border-surface-dim shadow-sm rounded-2xl p-10 text-center space-y-3">
          <Sparkles className="w-10 h-10 text-text-secondary opacity-50 mx-auto" />
          <p className="text-text-primary font-bold">No active invitations</p>
          <p className="text-text-secondary text-xs max-w-sm mx-auto">
            Initiate a new Mystery Challenge to get paired with compatible
            partners in your area.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {invitations.map((inv) => {
            const isSender = inv.sender_id === user?.id;
            const partnerName = isSender
              ? inv.receiver_name || "Mystery Partner"
              : inv.sender_name || "Mystery Partner";
            const partnerRs = isSender ? inv.receiver_rs : inv.sender_rs;
            const expiresText = inv.expires_at
              ? formatDistanceToNow(new Date(inv.expires_at), {
                  addSuffix: true,
                })
              : "soon";

            return (
              <div
                key={inv.id}
                className="bg-surface border border-surface-dim shadow-sm hover:shadow-md transition-shadow rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-surface-dim transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-950 text-emerald-400 border border-emerald-800/60 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                      {inv.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-text-secondary">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Expires {expiresText}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    Challenge with {partnerName}
                    {partnerRs !== undefined && (
                      <span className="text-xs bg-canvas text-emerald-400 px-2 py-0.5 rounded font-mono">
                        {partnerRs}% RS
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-text-secondary">
                    {isSender
                      ? "Waiting for partner to accept your invitation..."
                      : "Partner invited you to a surprise challenge! Accept to reveal meetup details."}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-stretch sm:self-auto">
                  {isSender && inv.sender_accepted ? (
                    <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      You Accepted
                    </span>
                  ) : !isSender && inv.receiver_accepted ? (
                    <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      You Accepted
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => onRespond(inv.id, "ACCEPT")}
                        disabled={isResponding}
                        className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Accept
                      </button>
                      <button
                        onClick={() => onRespond(inv.id, "DECLINE")}
                        disabled={isResponding}
                        className="flex-1 sm:flex-initial px-4 py-2 bg-canvas hover:bg-red-900/60 hover:text-red-300 text-text-secondary font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Pass
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
