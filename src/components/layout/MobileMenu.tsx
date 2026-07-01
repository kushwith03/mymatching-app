import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Calendar,
  Users,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";

export const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      logout();
      setIsOpen(false);
      navigate("/auth/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const navItems = [
    { icon: Calendar, label: "My Activities", path: "/activities" },
    { icon: Users, label: "Clubs & Squads", path: "/clubs" },
    { icon: Users, label: "Friends", path: "/friends" },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-full transition-colors"
      >
        <Menu size={22} />
      </button>

      {isOpen && createPortal(
        <div className="fixed inset-0 z-[9999] lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Drawer */}
          <div className="absolute top-0 right-0 bottom-0 w-[280px] bg-surface border-l border-surface-dim flex flex-col shadow-2xl animate-in slide-in-from-right-full duration-300">
            <div className="p-4 border-b border-surface-dim flex justify-between items-center bg-canvas">
              <span className="font-bold text-text-primary">Menu</span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-text-secondary hover:bg-surface-hover rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              {user && (
                <div className="flex flex-col px-3 space-y-1">
                  <div className="px-4 py-2 mb-2">
                     <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Navigation</span>
                  </div>
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-xl transition-all"
                    >
                      <item.icon size={20} className="opacity-70" />
                      {item.label}
                    </Link>
                  ))}
                  <hr className="my-4 border-surface-dim" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive-red hover:bg-red-50 rounded-xl transition-all w-full text-left"
                  >
                    <LogOut size={20} className="opacity-70" />
                    Log Out
                  </button>
                </div>
              )}
              {!user && (
                <div className="px-5 mt-4">
                  <Link
                    to="/auth/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center w-full py-3 bg-primary text-white rounded-xl font-bold"
                  >
                    Log In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
