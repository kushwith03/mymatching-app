import { Link, useLocation } from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarNavProps {
  navItems: {
    icon: any;
    label: string;
    path: string;
    badge?: number;
  }[];
}

export const SidebarNav = ({ navItems }: SidebarNavProps) => {
  const location = useLocation();

  return (
    <nav className="flex-1 px-3 space-y-0.5 mt-4 overflow-y-auto custom-scrollbar">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center justify-between px-3 py-2 rounded-md transition-all text-sm font-medium relative group",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-text-secondary hover:bg-canvas hover:text-text-primary",
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon
                size={16}
                strokeWidth={isActive ? 2.5 : 2}
                className={cn(
                  isActive
                    ? "text-primary"
                    : "text-text-secondary opacity-60 group-hover:opacity-100",
                )}
              />
              <span>{item.label}</span>
            </div>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="bg-primary text-white px-1.5 py-0.5 rounded text-[10px] font-black min-w-[18px] text-center shadow-elevation-1">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};
