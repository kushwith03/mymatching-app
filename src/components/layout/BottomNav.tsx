import { LayoutGrid, Calendar, ShieldCheck, Bell, MessageSquare } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useNotifications } from '@/hooks/useNotifications';
import { useMyScheduleCounts } from '@/hooks/useMySchedule';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BottomNav = () => {
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const { data: scheduleCounts } = useMyScheduleCounts();

  const navItems = [
    { icon: LayoutGrid, label: 'Explore', path: '/' },
    { icon: Calendar, label: 'Activities', path: '/activities', badge: scheduleCounts?.pending },
    { icon: MessageSquare, label: 'Chat', path: '/messages' },
    { icon: ShieldCheck, label: 'Trust', path: '/trust' },
    { icon: Bell, label: 'Alerts', path: '/notifications', badge: unreadCount },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] z-[100] px-4 py-2 flex items-center justify-between pb-safe shadow-2xl">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 min-w-[64px] transition-all",
              isActive ? "text-[#064E3B]" : "text-gray-400"
            )}
          >
            <div className="relative">
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </div>
            <span className={cn(
              "text-[9px] font-black uppercase tracking-widest",
              isActive ? "opacity-100" : "opacity-60"
            )}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
