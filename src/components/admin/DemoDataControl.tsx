import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { Terminal, Database, Trash2, Zap, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function DemoDataControl() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Dragging state
  const [position, setPosition] = useState({ x: window.innerWidth - 80, y: window.innerHeight - 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; initX: number; initY: number; dragged: boolean } | null>(null);

  useEffect(() => {
    // Initial safe position
    setPosition({ x: window.innerWidth - 80, y: window.innerHeight - 100 });

    const handleResize = () => {
      setPosition(prev => ({
        x: Math.min(prev.x, window.innerWidth - 60),
        y: Math.min(prev.y, window.innerHeight - 60)
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) return null;

  const handleGenerate = async () => {
    setLoading(true);
    setMessage("Generating data...");
    try {
      const res = await api.post("/demo/generate");
      setMessage(`> Created ${res.data.activitiesCount} activities.`);
      queryClient.invalidateQueries();
    } catch (err: any) {
      setMessage(`> Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    setMessage("Removing data...");
    try {
      await api.post("/demo/remove");
      setMessage("> Demo data removed.");
      queryClient.invalidateQueries();
    } catch (err: any) {
      setMessage(`> Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    setLoading(true);
    setMessage("Deleting account...");
    try {
      await api.delete("/demo/delete-account");
      setMessage("> Account deleted. Logging out...");
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 1500);
    } catch (err: any) {
      setMessage(`> Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResetDb = async () => {
    if (!window.confirm("Are you sure you want to completely reset the DB?")) return;
    setLoading(true);
    setMessage("Running DB migrations...");
    try {
      await api.post("/demo/reset-db");
      setMessage("> DB Reset successfully.");
      queryClient.invalidateQueries();
    } catch (err: any) {
      setMessage(`> Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: position.x,
      initY: position.y,
      dragged: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragRef.current) return;
    
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.dragged = true;
    }
    
    if (dragRef.current.dragged) {
      setPosition({
        x: Math.max(0, Math.min(dragRef.current.initX + dx, window.innerWidth - 60)),
        y: Math.max(0, Math.min(dragRef.current.initY + dy, window.innerHeight - 60))
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    if (dragRef.current && !dragRef.current.dragged) {
      setIsOpen(!isOpen);
    }
    dragRef.current = null;
  };

  return (
    <div 
      className="fixed z-[9999] font-mono" 
      style={{ left: position.x, top: position.y, touchAction: 'none' }}
    >
      {isOpen && (
        <div className="absolute bottom-16 right-0 mb-2 w-72 bg-white p-4 rounded-xl shadow-2xl border border-slate-200 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
            <Terminal size={14} className="text-slate-600" />
            <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">
              Dev Console
            </h3>
          </div>
          
          <div className="space-y-2">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full flex items-center justify-between px-3 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 py-2.5 rounded-lg uppercase tracking-wider hover:bg-emerald-100 disabled:opacity-50 transition-colors"
            >
              <span>Seed Demo Data</span>
              <Zap size={14} />
            </button>
            <button
              onClick={handleRemove}
              disabled={loading}
              className="w-full flex items-center justify-between px-3 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 py-2.5 rounded-lg uppercase tracking-wider hover:bg-amber-100 disabled:opacity-50 transition-colors"
            >
              <span>Clear Demo Data</span>
              <Trash2 size={14} />
            </button>
            
            <div className="h-px bg-slate-100 my-3" />
            
            <button
              onClick={handleDeleteAccount}
              disabled={loading}
              className="w-full flex items-center justify-between px-3 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 py-2.5 rounded-lg uppercase tracking-wider hover:bg-rose-100 disabled:opacity-50 transition-colors"
            >
              <span>Nuke My Account</span>
              <AlertTriangle size={14} />
            </button>
            <button
              onClick={handleResetDb}
              disabled={loading}
              className="w-full flex items-center justify-between px-3 text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300 py-2.5 rounded-lg uppercase tracking-wider hover:bg-slate-200 disabled:opacity-50 transition-colors"
            >
              <span>DB Reset (Migrate)</span>
              <Database size={14} />
            </button>
          </div>
          
          <div className="mt-4 bg-slate-50 rounded-lg p-2.5 min-h-[40px] border border-slate-200 flex items-center">
            <p className="text-[10px] text-slate-600 font-mono leading-relaxed break-words">
              {message || "> Ready."}
            </p>
          </div>
        </div>
      )}
      <button
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="w-12 h-12 bg-white text-slate-700 rounded-full shadow-2xl border-2 border-slate-200 flex items-center justify-center hover:scale-105 hover:bg-slate-50 hover:text-emerald-600 active:scale-95 transition-all cursor-pointer group"
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <Terminal size={22} className="group-hover:animate-pulse" />
      </button>
    </div>
  );
}
