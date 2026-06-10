import { LayoutGrid, Calendar, ShieldCheck, User, Bell, LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuthStore } from '@/store/authStore';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import api from '@/lib/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { icon: LayoutGrid, label: 'Marketplace', path: '/' },
  { icon: Calendar, label: 'My Activities', path: '/activities' },
  { icon: ShieldCheck, label: 'Trust Dashboard', path: '/trust' },
  { icon: User, label: 'Profile', path: '/profile' },
  { icon: Bell, label: 'Notifications', path: '/notifications' },
];

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { data: trustProfile } = useTrustProfile();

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
    <aside className="w-[280px] bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-trust-green tracking-tight">MyMatching</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-trust-blue font-medium",
              location.pathname === item.path 
                ? "bg-trust-green text-white" 
                : "hover:bg-gray-50"
            )}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-trust-red font-medium hover:bg-red-50 mt-auto"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-trust-green flex items-center justify-center text-white font-bold text-xs uppercase">
            {user?.phone_number.slice(-2)}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground truncate max-w-[140px]">
              {user?.display_name || 'Guest'}
            </p>
            <p className="text-xs text-trust-blue">
              {trustProfile ? getTierLabel(trustProfile.tier) : 'New Member'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
