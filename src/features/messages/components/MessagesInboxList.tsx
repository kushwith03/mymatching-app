import { Link } from "react-router-dom";
import { MessageSquare, Users, ChevronRight, Inbox, Clock, Heart } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Skeleton } from "@/components/ui/Skeleton";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MessagesInboxListProps {
  isInitialLoad: boolean;
  filteredChats: any[];
  now: number;
}

export const MessagesInboxList = ({
  isInitialLoad,
  filteredChats,
  now,
}: MessagesInboxListProps) => {
  return (
    <div className="space-y-4">
      {isInitialLoad ? (
        // Refined Conversation List Skeleton
        Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-surface-dim rounded-[32px] p-8 shadow-elevation-1 overflow-hidden relative"
          >
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-start gap-6 w-full">
                <Skeleton className="w-16 h-16 rounded-[24px] shrink-0" />
                <div className="space-y-3 w-full pt-1">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-6 w-48 rounded-md" />
                  </div>
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-3 w-24 rounded-sm" />
                    <Skeleton className="h-3 w-32 rounded-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))
      ) : filteredChats.length > 0 ? (
        filteredChats.map((chat: any) => {
          const startTime = new Date(chat.start_time);
          const isPast = startTime.getTime() < now;
          const isDating =
            chat.type === "DATING" ||
            (chat.is_dm && chat.category === "DATING");

          return (
            <Link
              key={chat.id}
              to={
                chat.is_dm
                  ? `/messages/dm/${chat.id}`
                  : `/messages/activity/${chat.id}`
              }
              className={cn(
                "block bg-white border border-gray-200 rounded-[16px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:bg-[#F8F9FF] hover:border-gray-300 transition-all group relative overflow-hidden",
                isPast && !chat.latest_message && "opacity-60 grayscale-[0.2]",
              )}
            >
              <div className="flex items-start justify-between relative z-10">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-[12px] bg-[#F8F9FF] flex items-center justify-center text-[#2D5A4C] font-bold text-2xl border border-gray-200 group-hover:scale-105 transition-transform overflow-hidden shrink-0">
                    {chat.is_dm ? (
                      chat.other_user?.profile_photo_url ? (
                        <img
                          src={chat.other_user.profile_photo_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : isDating ? (
                        <Heart size={24} className="text-pink-500" />
                      ) : (
                        <Users size={24} />
                      )
                    ) : chat.category === "SPORTS" ? (
                      "🏸"
                    ) : chat.category === "OUTDOOR" ? (
                      "🌳"
                    ) : (
                      "🤝"
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="text-lg font-semibold text-gray-900 tracking-tight group-hover:text-[#2D5A4C] transition-colors">
                        {chat.title}
                      </h3>
                      {isDating && (
                        <span className="px-2 py-0.5 bg-pink-50 text-pink-600 text-[10px] font-semibold uppercase rounded border border-pink-200">
                          Dating Match 💕
                        </span>
                      )}
                      {chat.host_id === chat.current_user_id && (
                        <span className="px-2 py-0.5 bg-[#2D5A4C]/10 text-[#2D5A4C] text-[10px] font-semibold uppercase rounded border border-[#2D5A4C]/20">
                          Host
                        </span>
                      )}
                      {typeof chat.unread_count === "number" &&
                        chat.unread_count > 0 && (
                          <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">
                            {chat.unread_count} new
                          </span>
                        )}
                    </div>
                    <div className="flex flex-col gap-1 text-text-secondary w-full max-w-[250px] sm:max-w-[350px]">
                      {chat.latest_message ? (
                        <div className="flex items-center gap-1.5 w-full">
                          <span className="text-xs text-gray-500 truncate">
                            {chat.latest_message.content}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">
                            •{" "}
                            {new Date(
                              chat.latest_message.created_at,
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-gray-400">
                          <Clock size={14} className="opacity-70" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">
                            {startTime.toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}{" "}
                            at{" "}
                            {startTime.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      )}

                      {!chat.is_dm && !chat.latest_message && (
                        <div className="flex items-center gap-1.5">
                          <Users size={14} className="opacity-70" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">
                            {chat.approved_count} Participants
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2D5A4C]/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={20} className="text-[#2D5A4C]" />
                  </div>
                </div>
              </div>

              {/* Subtle Background Pattern */}
              <MessageSquare
                className="absolute -right-6 -bottom-6 text-primary/[0.03] -rotate-12 group-hover:rotate-0 transition-transform duration-700"
                size={160}
              />
            </Link>
          );
        })
      ) : (
        <div className="py-32 bg-surface rounded-[40px] border border-surface-dim border-dashed text-center space-y-8 shadow-sm">
          <div className="w-24 h-24 bg-canvas rounded-full flex items-center justify-center mx-auto shadow-inner border border-surface-dim">
            <Inbox className="text-text-secondary" size={40} />
          </div>
          <div className="space-y-2">
            <p className="text-xl font-bold text-text-primary uppercase tracking-tight">
              No Messages Found
            </p>
            <p className="text-xs text-text-secondary font-medium uppercase tracking-widest leading-relaxed px-12">
              You don&apos;t have any active conversations in this category yet.
            </p>
          </div>
          <Link
            to="/"
            className="inline-block bg-primary text-surface px-10 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-elevation-2 hover:shadow-elevation-3 active:scale-95 transition-all"
          >
            Browse Marketplace
          </Link>
        </div>
      )}
    </div>
  );
};
