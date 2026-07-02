import React from "react";
import { Loader2, ImageIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface DatingChatRoomSummary {
  room_id: string;
  match_id: string;
  match_status: string;
  partner: {
    id: string;
    username: string;
    display_name: string;
    profile_photo_url?: string;
    reliability_score: number;
    identity_tier: number;
  };
  latest_message?: any;
  unread_count: number;
}

interface DatingChatSidebarProps {
  rooms: DatingChatRoomSummary[];
  isLoadingRooms: boolean;
  activeRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
}

export const DatingChatSidebar: React.FC<DatingChatSidebarProps> = ({
  rooms,
  isLoadingRooms,
  activeRoomId,
  onSelectRoom,
}) => {
  return (
    <div
      className={`w-full md:w-80 border-r border-surface-dim flex flex-col bg-canvas ${
        activeRoomId ? "hidden md:flex" : "flex"
      }`}
    >
      <div className="p-5 border-b border-surface-dim bg-canvas flex items-center justify-between shrink-0">
        <h2 className="text-lg font-black text-text-primary tracking-wide">
          Messages
        </h2>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#064E3B] text-emerald-300 border border-emerald-500/30">
          {rooms.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-surface-dim custom-scrollbar">
        {isLoadingRooms ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-8 text-center text-text-secondary text-sm">
            <p>No active chat conversations yet.</p>
            <p className="text-xs text-text-secondary mt-1">
              Match with candidates to begin messaging!
            </p>
          </div>
        ) : (
          rooms.map((room) => {
            const isSelected = room.room_id === activeRoomId;
            return (
              <button
                key={room.room_id}
                onClick={() => onSelectRoom(room.room_id)}
                className={`w-full p-4 flex items-center gap-3 text-left transition-all duration-200 hover:bg-surface ${
                  isSelected
                    ? "bg-surface border-l-4 border-[#064E3B]"
                    : "border-l-4 border-transparent"
                }`}
              >
                <div className="relative">
                  <img
                    src={
                      room.partner.profile_photo_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${room.partner.username}`
                    }
                    alt={room.partner.display_name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500/30 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-[#064E3B] text-emerald-300 text-[10px] font-black px-1.5 py-0.5 rounded-full border border-emerald-500/50 shadow">
                    {room.partner.reliability_score}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-text-primary text-sm truncate">
                      {room.partner.display_name}
                    </span>
                    {room.latest_message && (
                      <span className="text-[11px] text-text-secondary font-medium whitespace-nowrap">
                        {formatDistanceToNow(
                          new Date(room.latest_message.created_at),
                          { addSuffix: false },
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-secondary truncate mt-0.5">
                    {room.latest_message ? (
                      room.latest_message.message_type === "image" ? (
                        <span className="italic flex items-center gap-1">
                          <ImageIcon className="w-3 h-3 text-emerald-400" />{" "}
                          Photo
                        </span>
                      ) : (
                        room.latest_message.content
                      )
                    ) : (
                      <span className="italic text-emerald-400/80">
                        New match! Say hello 👋
                      </span>
                    )}
                  </p>
                </div>

                {room.unread_count > 0 && (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg shadow-emerald-500/40 animate-pulse">
                    {room.unread_count}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
