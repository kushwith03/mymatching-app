import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useEffect } from 'react';
import MessagesInbox from './MessagesInbox';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export default function MessagesLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isRoot = location.pathname === '/messages' || location.pathname === '/messages/';
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  // Fetch Unified Inbox (Shares cache with MessagesInbox)
  const { data: allChats = [], isLoading: isInitialLoad } = useQuery({
    queryKey: ['messages-inbox'],
    queryFn: async () => {
      const { data } = await api.get('/dms/inbox');
      return data.data || [];
    },
  });

  // Auto-Navigate on Desktop if exactly at /messages
  useEffect(() => {
    if (!isInitialLoad && allChats.length > 0) {
      if (isRoot && isDesktop) {
        const first = allChats[0];
        const route = first.is_dm ? `/messages/dm/${first.id}` : `/messages/activity/${first.id}`;
        navigate(route, { replace: true });
      }
    }
  }, [isInitialLoad, allChats, isRoot, navigate, isDesktop]);

  return (
    <div className="absolute inset-0 bg-[#F8F9FF] flex overflow-hidden">
      {/* Left Sidebar (Inbox) - Hidden on mobile if a chat is open */}
      <div className={`w-full lg:w-[400px] xl:w-[450px] shrink-0 h-full border-r border-gray-200 bg-[#F8F9FF] flex flex-col ${!isRoot ? 'hidden lg:flex' : 'flex'}`}>
        <MessagesInbox isSidebar />
      </div>

      {/* Right Pane (Chat Area) - Hidden on mobile if no chat is open */}
      <div className={`flex-1 h-full bg-white relative ${isRoot ? 'hidden lg:block' : 'block'}`}>
        <Outlet />
      </div>
    </div>
  );
}
