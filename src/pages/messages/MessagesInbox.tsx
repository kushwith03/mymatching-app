import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { MessageSquare, Users, ChevronRight, Inbox, Clock, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MessagesInbox({
  isSidebar = false,
}: {
  isSidebar?: boolean;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [filter, setFilter] = useState<"ALL" | "DATING" | "ACTIVITY" | "DM">("ALL");

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Unified Inbox
  const { data: allChats = [], isLoading: isInitialLoad } = useQuery({
    queryKey: ["messages-inbox"],
    queryFn: async () => {
      const { data } = await api.get("/dms/inbox");
      return data.data || [];
    },
  });

  const filteredChats = allChats.filter((chat: any) => {
    if (filter === "ALL") return true;
    if (filter === "DATING") return chat.type === "DATING" || (chat.is_dm && chat.category === "DATING");
    if (filter === "ACTIVITY") return chat.type === "ACTIVITY" || !chat.is_dm;
    if (filter === "DM") return chat.type === "DM" || (chat.is_dm && chat.category !== "DATING");
    return true;
  });

  return (
    <div
      className={cn(
        "w-full bg-[#F8F9FF] flex flex-col",
        isSidebar ? "h-full" : "min-h-screen",
      )}
    >
      <header className="px-12 py-8 bg-white border-b border-gray-200 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
            Messages
          </h1>
          <p className="text-[#2D5A4C] font-medium text-sm tracking-wide opacity-80">
            Coordination boards and conversations for your active intents
          </p>
        </div>
      </header>

      <div className={cn("mx-auto w-full border-b border-gray-200 bg-white px-12 py-3 flex items-center gap-2 overflow-x-auto", isSidebar && "px-4 py-2")}>
        {[
          { id: "ALL", label: "All Messages" },
          { id: "DATING", label: "Dating Matches 💕" },
          { id: "ACTIVITY", label: "Activities 🎯" },
          { id: "DM", label: "Direct Messages 💬" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider shrink-0",
              filter === tab.id
                ? "bg-[#2D5A4C] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "mx-auto flex-1 overflow-y-auto w-full custom-scrollbar",
          isSidebar ? "p-4" : "p-12 max-w-4xl",
        )}
      >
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
              const isDating = chat.type === "DATING" || (chat.is_dm && chat.category === "DATING");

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
                          {typeof chat.unread_count === "number" && chat.unread_count > 0 && (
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
      </div>
    </div>
  );
}
