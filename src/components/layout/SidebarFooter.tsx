import { LogOut, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

interface SidebarFooterProps {
  user: any;
  trustProfile: any;
  handleLogout: () => void;
}

export const SidebarFooter = ({
  user,
  trustProfile,
  handleLogout,
}: SidebarFooterProps) => {
  const getTierLabel = (tier: string) => {
    switch (tier) {
      case "NEW_MEMBER":
        return "New Member";
      case "RELIABLE_MEMBER":
        return "Reliable Member";
      case "TRUSTED_MEMBER":
        return "Trusted Member";
      case "ELITE_MEMBER":
        return "Elite Member";
      default:
        return "New Member";
    }
  };

  return (
    <div className="p-4 border-t border-surface-dim bg-canvas/50">
      {user ? (
        <>
          <Link
            to={`/profile`}
            className="flex items-center justify-between p-2 rounded-md hover:bg-surface border border-transparent hover:border-surface-dim hover:shadow-elevation-1 transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              {user.profile_photo_url ? (
                <img
                  src={user.profile_photo_url}
                  alt={user.display_name || ""}
                  className="w-8 h-8 rounded-full object-cover border border-surface-dim"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-black text-xs uppercase shadow-elevation-1">
                  {user.display_name?.slice(0, 1) || "U"}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-black text-text-primary truncate">
                  {user.display_name || "User"}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] font-bold text-trust-indigo uppercase tracking-widest flex items-center gap-1">
                    <ShieldCheck size={10} />
                    {trustProfile ? getTierLabel(trustProfile.tier) : "New"}
                  </span>
                </div>
              </div>
            </div>
          </Link>

          <div className="flex flex-col gap-1 mt-2">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-bold text-text-secondary opacity-60 hover:text-destructive-red hover:bg-destructive-red/10 transition-all"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-[10px] text-text-secondary text-center px-2 mb-1 uppercase font-bold tracking-wider">
            Join the community
          </p>
          <Link
            to="/auth/login"
            className="w-full flex items-center justify-center py-2.5 rounded-md text-xs font-black bg-primary text-white hover:bg-primary-hover shadow-elevation-1 transition-all"
          >
            Sign Up or Log In
          </Link>
        </div>
      )}
      <div className="text-center mt-3">
        <span className="text-[10px] text-text-secondary/40 font-bold tracking-widest">v{import.meta.env.VITE_APP_VERSION || "0.0.0"} 🚀</span>
      </div>
    </div>
  );
};
