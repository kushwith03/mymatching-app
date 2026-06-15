import { LayoutGrid, Calendar, ShieldCheck, Bell, Settings, MessageSquare, LogOut, Users } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuthStore } from '@/store/authStore';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import { useNotifications } from '@/hooks/useNotifications';
import { useMyScheduleCounts } from '@/hooks/useMySchedule';
import api from '@/lib/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { data: trustProfile } = useTrustProfile();
  const { unreadCount } = useNotifications();
  const { data: scheduleCounts } = useMyScheduleCounts();

  const navItems = [
    { icon: LayoutGrid, label: 'Explore', path: '/' },
    { icon: Calendar, label: 'My Activities', path: '/activities', badge: scheduleCounts?.pending },
    { icon: Users, label: 'Groups & Clubs', path: '/groups' },
    { icon: Users, label: 'Friends', path: '/friends' },
    { icon: ShieldCheck, label: 'Trust Dashboard', path: '/trust' },
    { icon: MessageSquare, label: 'Messages', path: '/messages' },
    { icon: Bell, label: 'Notifications', path: '/notifications', badge: unreadCount },
  ];

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      logout();
      navigate('/auth/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const getTierLabel = (tier: string) => {
    switch (tier) {
      case 'NEW_MEMBER': return 'New Member';
      case 'RELIABLE_MEMBER': return 'Reliable Member';
      case 'TRUSTED_MEMBER': return 'Trusted Member';
      case 'ELITE_MEMBER': return 'Elite Member';
      default: return 'New Member';
    }
  };

  return (
    <aside className="hidden lg:flex w-[240px] bg-white border-r border-[#E5E7EB] h-screen sticky top-0 flex-col z-20 shrink-0">
      {/* Top Section: Logo */}
      <div className="p-8">
        <h1 className="text-xl font-bold text-[#064E3B] tracking-tight">MyMatching</h1>
      </div>
      
      {/* Middle Section: Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center justify-between px-4 py-2.5 rounded-lg transition-all text-sm font-medium relative group",
                isActive 
                  ? "bg-[#064E3B]/5 text-[#064E3B]" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#064E3B] rounded-r-full" />
              )}
              
              <div className="flex items-center gap-3">
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} className={cn(isActive ? "text-[#064E3B]" : "text-gray-400 group-hover:text-gray-600")} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-[#064E3B] text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold min-w-[18px] text-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section: User Profile */}
      <div className="p-4 border-t border-[#E5E7EB]">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 transition-all group">
          <div className="flex items-center gap-3 min-w-0">
            {user?.profile_photo_url ? (
              <img 
                src={user.profile_photo_url} 
                alt={user.display_name || ''} 
                className="w-9 h-9 rounded-full object-cover border border-[#E5E7EB]"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#064E3B] flex items-center justify-center text-white font-bold text-xs uppercase">
                {user?.display_name?.slice(0, 1) || 'U'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-gray-900 truncate">
                {user?.display_name || 'User'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="px-1.5 py-0.5 bg-[#064E3B]/10 text-[#064E3B] text-[9px] font-bold rounded uppercase tracking-wider">
                  {trustProfile ? getTierLabel(trustProfile.tier).split(' ')[0] : 'New'}
                </span>
              </div>
            </div>
          </div>
          <Link to="/profile" className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors">
            <Settings size={16} />
          </Link>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 mt-4 rounded-lg text-xs font-medium text-gray-400 hover:text-red-600 transition-all"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
