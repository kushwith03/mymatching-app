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
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-[2px] animate-in fade-in duration-1000">
      <div className="bg-white p-6 rounded-2xl shadow-2xl shadow-black/10 border border-gray-100 max-w-sm w-full space-y-4 animate-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 bg-[#064E3B]/10 rounded-full flex items-center justify-center text-[#064E3B]">
            <Server size={24} />
          </div>
          <Loader2 className="animate-spin text-gray-300" size={24} />
        </div>
        
        <div className="space-y-1">
          <h3 className="text-sm font-black uppercase tracking-tight text-gray-900 flex items-center gap-2">
            Waking up server <Sparkles size={14} className="text-amber-400" />
          </h3>
          <p className="text-xs font-medium text-gray-500 leading-relaxed">
            We're spinning up the MyMatching engine. Since we're using a free tier, this can take up to 50 seconds. Thanks for your patience!
          </p>
        </div>
        
        <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
          <div className="bg-[#064E3B] h-full w-full origin-left animate-[pulse_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}
