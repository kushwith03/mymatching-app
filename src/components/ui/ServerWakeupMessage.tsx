import { useState, useEffect } from 'react';
import { Server, Loader2, Sparkles } from 'lucide-react';

export default function ServerWakeupMessage() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show the message only if loading takes longer than 1.5 seconds
    const timer = setTimeout(() => {
      setShow(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="absolute inset-x-0 top-10 z-50 flex items-center justify-center pointer-events-none animate-in fade-in duration-1000">
      <div className="bg-white px-5 py-3 rounded-full shadow-lg shadow-black/5 border border-gray-100 flex items-center gap-3 animate-in slide-in-from-top-4 duration-700 pointer-events-auto">
        <Loader2 className="animate-spin text-[#064E3B]" size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">
          Finding Activities...
        </span>
      </div>
    </div>
  );
}
