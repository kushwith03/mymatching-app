import { Search, Plus } from "lucide-react";
import { Link } from "react-router-dom";

interface SidebarHeaderProps {
  user: any;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearchSubmit: (e: React.FormEvent) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const SidebarHeader = ({
  user,
  searchQuery,
  setSearchQuery,
  handleSearchSubmit,
  searchInputRef,
}: SidebarHeaderProps) => {
  return (
    <div className="p-6 pb-2 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 flex items-center justify-center">
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt="MyMatching Logo"
            className="w-8 h-8 drop-shadow-sm"
          />
        </div>
        <h1 className="text-lg font-black text-text-primary tracking-tight">
          MyMatching
        </h1>
      </div>

      <div className="space-y-2">
        {user && (
          <Link
            to="/activities/create"
            className="flex items-center gap-3 px-3 py-2 bg-primary text-white rounded-md text-sm font-bold hover:bg-primary-hover transition-all shadow-elevation-1 w-full"
          >
            <Plus size={16} />
            <span>Launch Intent</span>
          </Link>
        )}
        <form onSubmit={handleSearchSubmit} className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search
              size={16}
              className="text-text-secondary opacity-50 group-focus-within:text-primary group-focus-within:opacity-100 transition-colors"
            />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-12 py-2 bg-surface text-text-primary border border-surface-dim rounded-md text-sm font-medium placeholder:text-text-secondary hover:border-primary/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all outline-none"
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
            <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest border border-surface-dim px-1.5 py-0.5 rounded">
              Ctrl K
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
