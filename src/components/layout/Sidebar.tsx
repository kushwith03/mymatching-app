import { LayoutGrid, Calendar, ShieldCheck, User, Bell } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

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
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-trust-green flex items-center justify-center text-white font-bold">
            JD
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">John Doe</p>
            <p className="text-xs text-trust-blue">Reliable Member</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
