import { LayoutGrid, Calendar, ShieldCheck, User, Bell, LogOut, MessageSquareHeart } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuthStore } from '@/store/authStore';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import { useNotifications } from '@/hooks/useNotifications';
import { useUIStore } from '@/store/uiStore';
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
  const { openFeedbackModal } = useUIStore();

  const navItems = [
    { icon: LayoutGrid, label: 'Marketplace', path: '/' },
    { icon: Calendar, label: 'My Activities', path: '/activities' },
    { icon: ShieldCheck, label: 'Trust Dashboard', path: '/trust' },
    { icon: User, label: 'Profile', path: '/profile' },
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

  const getAvatarFallback = () => {
    if (user?.display_name) {
      return user.display_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    }
    return user?.username ? user.username.slice(0, 2).toUpperCase() : '??';
  };

  return (
    <aside className="w-[280px] bg-white border-r border-gray-100 h-screen sticky top-0 flex flex-col shadow-sm z-20">
      <div className="p-8 border-b border-gray-50">
        <h1 className="text-xl font-black text-trust-green tracking-tighter uppercase leading-none">MyMatching</h1>
        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1">Intent-First</p>
      </div>
      
      <nav className="flex-1 p-6 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center justify-between px-4 py-3 rounded-lg transition-all text-xs font-black uppercase tracking-widest",
              location.pathname === item.path 
                ? "bg-trust-green text-white shadow-lg shadow-trust-green/20 scale-[1.02]" 
                : "text-trust-blue hover:bg-gray-50 hover:text-trust-green"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon size={16} strokeWidth={3} />
              <span>{item.label}</span>
            </div>
            {item.badge !== undefined && item.badge > 0 && (
              <span className={cn(
                "px-1.5 py-0.5 rounded-full text-[8px] font-black min-w-[18px] text-center",
                location.pathname === item.path ? "bg-white text-trust-green" : "bg-trust-red text-white"
              )}>
                {item.badge}
              </span>
            )}
          </Link>
        ))}
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-xs font-black uppercase tracking-widest text-trust-red hover:bg-red-50 mt-12"
        >
          <LogOut size={16} strokeWidth={3} />
          <span>Exit Session</span>
        </button>

        <button
          onClick={openFeedbackModal}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-xs font-black uppercase tracking-widest text-trust-green hover:bg-trust-green/5 mt-2"
        >
          <MessageSquareHeart size={16} strokeWidth={3} />
          <span>Share Feedback</span>
        </button>
      </nav>

      <div className="p-6 border-t border-gray-50 bg-gray-50/30">
        <div className="bg-white border border-gray-100 rounded-lg p-4 flex items-center gap-3 shadow-sm">
          {user?.profile_photo_url ? (
            <img 
              src={user.profile_photo_url} 
              alt={user.display_name || ''} 
              className="w-10 h-10 rounded-lg object-cover shadow-sm shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-trust-green flex items-center justify-center text-white font-black text-[10px] uppercase shadow-sm shrink-0">
              {getAvatarFallback()}
            </div>
          )}
          <div className="min-w-0 text-left">
            <p className="text-xs font-black text-foreground truncate uppercase tracking-tight">
              {user?.display_name || 'Guest User'}
            </p>
            {user?.username && (
              <p className="text-[9px] font-black text-gray-400 truncate uppercase tracking-widest leading-none mt-0.5">
                @{user.username}
              </p>
            )}
            <div className="flex items-center gap-1.5 leading-none mt-1.5">
              <p className="text-[10px] font-black text-trust-green uppercase tracking-tighter opacity-70">
                {trustProfile ? getTierLabel(trustProfile.tier) : 'New Member'}
              </p>
              <span className="text-[8px] opacity-20 text-foreground">•</span>
              <p className="text-[10px] font-black text-trust-blue uppercase tracking-tighter opacity-70">
                {user?.identity_tier === 2 ? 'Trusted' : user?.identity_tier === 1 ? 'Verified' : 'Basic'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 flex flex-wrap gap-x-3 gap-y-1 text-[8px] font-black uppercase tracking-widest text-gray-300">
        <Link to="/legal/terms_of_service" className="hover:text-trust-green transition-colors">Terms</Link>
        <Link to="/legal/privacy_policy" className="hover:text-trust-green transition-colors">Privacy</Link>
        <Link to="/legal/community_guidelines" className="hover:text-trust-green transition-colors">Community</Link>
        <Link to="/legal/safety_guidelines" className="hover:text-trust-green transition-colors">Safety</Link>
        <Link to="/legal/cookie_policy" className="hover:text-trust-green transition-colors">Cookies</Link>
      </div>
    </aside>
  );
};
