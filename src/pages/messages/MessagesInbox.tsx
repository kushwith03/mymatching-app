import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { MessageSquare, Users, ChevronRight, Inbox, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MessagesInbox() {
  // Fetch Hosting Activities
  const { data: hostingData, isLoading: hostingLoading } = useQuery({
    queryKey: ['my-schedule-hosting'],
    queryFn: async () => {
      const { data } = await api.get('/user/me/activities/hosting');
      return data.activities;
    },
  });

  // Fetch Upcoming (Approved) Activities
  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ['my-schedule-upcoming'],
    queryFn: async () => {
      const { data } = await api.get('/user/me/activities/upcoming');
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

  const allChats = useMemo(() => {
    return [
      ...(hostingData || []),
      ...(upcomingData || []),
      ...(dmsData || [])
    ].sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());
  }, [hostingData, upcomingData, dmsData]);

  // If ANY query is still fetching, we'll consider it loading ONLY if there's no data yet.
  // This allows progressive rendering.
  const isInitialLoad = (hostingLoading && !hostingData) && (upcomingLoading && !upcomingData) && (dmsLoading && !dmsData);

  const [now] = useState(() => Date.now());

  return (
    <div className="w-full min-h-screen bg-canvas">
      <header className="px-12 py-10 bg-surface border-b border-surface-dim flex items-center justify-between shadow-elevation-1">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-text-primary tracking-tight uppercase">Messages</h1>
          <p className="text-primary font-bold text-xs uppercase tracking-widest opacity-60">Coordination boards for your active intents</p>
        </div>
      </header>

      <div className="p-12 max-w-4xl mx-auto">
        <div className="space-y-4">
          {isInitialLoad ? (
            // Refined Conversation List Skeleton
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-surface border border-surface-dim rounded-[32px] p-8 shadow-elevation-1 overflow-hidden relative">
                <div className="flex items-start justify-between relative z-10">
                  <div className="flex items-start gap-6 w-full">
                    {/* Avatar Placeholder */}
                    <Skeleton className="w-16 h-16 rounded-[24px] shrink-0" />
                    
                    <div className="space-y-3 w-full pt-1">
                      <div className="flex items-center gap-3">
                        {/* Title Placeholder */}
                        <Skeleton className="h-6 w-48 rounded-md" />
                      </div>
                      <div className="flex items-center gap-4">
                        {/* Time Placeholder */}
                        <Skeleton className="h-3 w-24 rounded-sm" />
                        {/* Participants Placeholder */}
                        <Skeleton className="h-3 w-32 rounded-sm" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Chevron Placeholder */}
                  <div className="flex items-center gap-3 mt-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                  </div>
                </div>
              </div>
            ))
          ) : allChats.length > 0 ? (
            allChats.map((chat: any) => {
              const startTime = new Date(chat.start_time);
              const isPast = startTime.getTime() < now;

              return (
                <Link 
                  key={chat.id}
                  to={chat.is_dm ? `/messages/dm/${chat.id}` : `/activities/${chat.id}?tab=coordination`}
                  className={cn(
                    "block bg-surface border border-surface-dim rounded-[32px] p-8 shadow-elevation-1 hover:shadow-elevation-3 transition-all group relative overflow-hidden",
                    isPast && "opacity-60 grayscale-[0.2]"
                  )}
                >
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-start gap-6">
                      <div className="w-16 h-16 rounded-[24px] bg-canvas flex items-center justify-center text-primary font-bold text-2xl shadow-inner border border-surface-dim group-hover:scale-105 transition-transform overflow-hidden">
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
                          <h3 className="text-lg font-bold text-text-primary uppercase tracking-tight group-hover:text-primary transition-colors">{chat.title}</h3>
                          {chat.host_id === chat.current_user_id && (
                            <span className="px-2 py-0.5 bg-primary/10 text-primary text-[8px] font-black uppercase rounded-md border border-primary/20 shadow-elevation-1">Host</span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-text-secondary">
                          <div className="flex items-center gap-1.5">
                            <Clock size={14} className="opacity-70" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">
                              {startTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {!chat.is_dm && (
                            <div className="flex items-center gap-1.5">
                              <Users size={14} className="opacity-70" />
                              <span className="text-[10px] font-bold uppercase tracking-widest">{chat.approved_count} Participants</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-elevation-1">
                         <ChevronRight size={20} className="text-primary" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Subtle Background Pattern */}
                  <MessageSquare className="absolute -right-6 -bottom-6 text-primary/[0.03] -rotate-12 group-hover:rotate-0 transition-transform duration-700" size={160} />
                </Link>
              );
            })
          ) : (
            <div className="py-32 bg-surface rounded-[40px] border border-surface-dim border-dashed text-center space-y-8 shadow-sm">
               <div className="w-24 h-24 bg-canvas rounded-full flex items-center justify-center mx-auto shadow-inner border border-surface-dim">
                 <Inbox className="text-text-secondary" size={40} />
               </div>
               <div className="space-y-2">
                 <p className="text-xl font-bold text-text-primary uppercase tracking-tight">Inbox Empty</p>
                 <p className="text-xs text-text-secondary font-medium uppercase tracking-widest leading-relaxed px-12">
                   You need to be an approved guest or a host <br /> to access coordination messages.
                 </p>
               </div>
               <Link to="/" className="inline-block bg-primary text-surface px-10 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-elevation-2 hover:shadow-elevation-3 active:scale-95 transition-all">
                  Browse Marketplace
               </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
