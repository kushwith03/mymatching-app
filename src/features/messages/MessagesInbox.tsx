import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useState, useEffect } from "react";
import { MessagesInboxHeader } from "./components/MessagesInboxHeader";
import { MessagesInboxList } from "./components/MessagesInboxList";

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
    if (filter === "DATING")
      return chat.type === "DATING" || (chat.is_dm && chat.category === "DATING");
    if (filter === "ACTIVITY") return chat.type === "ACTIVITY" || !chat.is_dm;
    if (filter === "DM")
      return chat.type === "DM" || (chat.is_dm && chat.category !== "DATING");
    return true;
  });

  return (
    <div
      className={cn(
        "w-full bg-[#F8F9FF] flex flex-col",
        isSidebar ? "h-full" : "min-h-screen",
      )}
    >
      <MessagesInboxHeader
        isSidebar={isSidebar}
        filter={filter}
        setFilter={setFilter}
      />

      <div
        className={cn(
          "mx-auto flex-1 overflow-y-auto w-full custom-scrollbar",
          isSidebar ? "p-4" : "p-12 max-w-4xl",
        )}
      >
        <MessagesInboxList
          isInitialLoad={isInitialLoad}
          filteredChats={filteredChats}
          now={now}
        />
      </div>
    </div>
  );
}
