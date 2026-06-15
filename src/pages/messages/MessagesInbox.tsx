import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { MessageSquare, Users, ChevronRight, Inbox, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MessagesInbox() {
  // Fetch Hosting Activities
  const { data: hostingData, isLoading: hostingLoading } = useQuery({
    queryKey: ['my-schedule-hosting'],
    queryFn: async () => {
      const { data } = await api.get('/user/me/schedule/hosting');
      return data.activities;
    },
  });

  // Fetch Upcoming (Approved) Activities
  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ['my-schedule-upcoming'],
    queryFn: async () => {
      const { data } = await api.get('/user/me/schedule/upcoming');
      return data.participations.map((p: any) => p.activity);
    },
  });

  // Fetch Direct Messages
  const { data: dmsData, isLoading: dmsLoading } = useQuery({
    queryKey: ['my-dms'],
    queryFn: async () => {
      const { data } = await api.get('/dms');
      return data.data.map((dm: any) => ({
        id: dm.room_id,
        is_dm: true,
        title: dm.other_user.display_name,
        other_user: dm.other_user,
        start_time: dm.latest_message ? dm.latest_message.created_at : new Date().toISOString(),
        category: 'DM'
      }));
    },
  });

  const isLoading = hostingLoading || upcomingLoading || dmsLoading;
  
  // Combine and de-duplicate (if any)
  const allChats = [
    ...(hostingData || []),
    ...(upcomingData || []),
    ...(dmsData || [])
  ].sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

  if (isLoading) return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB]">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-4 border-[#064E3B] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-[#064E3B] font-bold uppercase tracking-widest text-[10px]">Opening Encrypted Inbox...</p>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      <header className="px-12 py-10 bg-white border-b border-[#E5E7EB] flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Messages</h1>
          <p className="text-[#064E3B] font-bold text-xs uppercase tracking-widest opacity-60">Coordination boards for your active intents</p>
        </div>
      </header>

      <div className="p-12 max-w-4xl mx-auto">
        <div className="space-y-4">
          {allChats.length > 0 ? (
            allChats.map((chat: any) => {
              const startTime = new Date(chat.start_time);
              const isPast = startTime.getTime() < Date.now();

              return (
                <Link 
                  key={chat.id}
                  to={chat.is_dm ? `/messages/dm/${chat.id}` : `/activities/${chat.id}?tab=coordination`}
                  className={cn(
                    "block bg-white border border-[#E5E7EB] rounded-[32px] p-8 shadow-soft hover:shadow-soft-lg hover:border-[#064E3B]/20 transition-all group relative overflow-hidden",
                    isPast && "opacity-60"
                  )}
                >
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-start gap-6">
                      <div className="w-16 h-16 rounded-[24px] bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold text-2xl shadow-inner border border-gray-100 group-hover:scale-110 transition-transform overflow-hidden">
                        {chat.is_dm ? (
                          chat.other_user?.profile_photo_url ? (
                            <img src={chat.other_user.profile_photo_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Users size={24} />
                          )
                        ) : chat.category === 'SPORTS' ? '🏸' : chat.category === 'OUTDOOR' ? '🌳' : '🤝'}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tight">{chat.title}</h3>
                          {chat.host_id === chat.current_user_id && (
                            <span className="px-2 py-0.5 bg-[#064E3B]/5 text-[#064E3B] text-[8px] font-black uppercase rounded-md border border-[#064E3B]/10">Host</span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-gray-400">
                          <div className="flex items-center gap-1.5">
                            <Clock size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">
                              {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">{chat.approved_count} Participants</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#064E3B]/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <ChevronRight size={20} className="text-[#064E3B]" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Subtle Background Pattern */}
                  <MessageSquare className="absolute -right-6 -bottom-6 text-[#064E3B]/[0.02] -rotate-12 group-hover:rotate-0 transition-transform duration-700" size={160} />
                </Link>
              );
            })
          ) : (
            <div className="py-32 bg-white rounded-[40px] border border-[#E5E7EB] border-dashed text-center space-y-8 shadow-sm">
               <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                 <Inbox className="text-gray-200" size={40} />
               </div>
               <div className="space-y-2">
                 <p className="text-xl font-bold text-gray-900 uppercase tracking-tight">Inbox Empty</p>
                 <p className="text-xs text-gray-500 font-medium uppercase tracking-widest leading-relaxed px-12">
                   You need to be an approved guest or a host <br /> to access coordination messages.
                 </p>
               </div>
               <Link to="/" className="inline-block bg-[#064E3B] text-white px-10 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#064E3B]/20 hover:opacity-90 transition-all">
                  Browse Marketplace
               </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
