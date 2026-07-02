import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useEffect } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export default function MessagesIndex() {
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // Fetch Unified Inbox (Shares cache with MessagesInbox)
  const { data: allChats = [], isLoading: isInitialLoad } = useQuery({
    queryKey: ["messages-inbox"],
    queryFn: async () => {
      const { data } = await api.get("/dms/inbox");
      return data.data || [];
    },
  });

  // Auto-Navigate on Desktop
  useEffect(() => {
    if (!isInitialLoad && allChats.length > 0) {
      if (isDesktop) {
        const first = allChats[0];
        const route = first.is_dm
          ? `/messages/dm/${first.id}`
          : `/messages/activity/${first.id}`;
        navigate(route, { replace: true });
      }
    }
  }, [isInitialLoad, allChats, navigate, isDesktop]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center h-full text-gray-500 bg-white">
      <p>Select a conversation to start chatting</p>
    </div>
  );
}
