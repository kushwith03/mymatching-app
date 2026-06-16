import { useState, useEffect } from 'react';
import { Target, SearchX, CheckCircle2, Loader } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const CATEGORIES = ['SPORTS', 'OUTDOOR', 'SOCIAL', 'PROFESSIONAL', 'GAMING', 'OTHER'];

interface EmptyMarketplaceProps {
  currentLat?: number;
  currentLng?: number;
  currentRadius?: number;
}

export default function EmptyMarketplace({ currentLat, currentLng, currentRadius }: EmptyMarketplaceProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('SPORTS');
  const [sessionId, setSessionId] = useState<string>('');
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!user) {
      let sid = localStorage.getItem('anon_session_id');
      if (!sid) {
        sid = Math.random().toString(36).substring(2, 15);
        localStorage.setItem('anon_session_id', sid);
      }
      setSessionId(sid);
    }
  }, [user]);

  const demandMutation = useMutation({
    mutationFn: async () => {
      // Default to some coords if not provided (e.g. user denied location)
      const lat = currentLat || 12.9716;
      const lng = currentLng || 77.5946;
      const radius_km = currentRadius || 10;

      const { data } = await api.post('/marketplace/demand', {
        category: selectedCategory,
        lat,
        lng,
        radius_km,
        anonymous_session_id: user ? undefined : sessionId,
      });
      return data;
    }
  });

  return (
    <div className="w-full flex flex-col items-center justify-center p-8 lg:p-16 text-center animate-in fade-in duration-500">
      <div className="w-24 h-24 bg-surface-dim rounded-full flex items-center justify-center mx-auto text-text-secondary mb-6 shadow-inner">
        <SearchX size={40} />
      </div>
      
      <div className="space-y-4 max-w-lg mb-10">
        <h2 className="text-3xl font-black text-text-primary tracking-tight uppercase">No Activities Found</h2>
        <p className="text-sm font-medium text-text-secondary leading-relaxed px-4">
          There are no upcoming activities in this area right now. 
          Register your intent, and we'll notify you when someone hosts something you might like!
        </p>
      </div>

      <div className="w-full max-w-md bg-surface border border-surface-dim rounded-3xl p-6 lg:p-8 shadow-elevation-1 space-y-8">
        <div className="space-y-4 text-left">
          <p className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] flex items-center gap-2">
            <Target size={12} className="text-primary" />
            What are you looking for?
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                  selectedCategory === category 
                    ? 'bg-primary text-white shadow-md' 
                    : 'bg-canvas text-text-secondary hover:bg-surface-dim hover:text-text-primary'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {demandMutation.isSuccess ? (
          <div className="bg-reliability-green/10 text-reliability-green p-4 rounded-xl flex items-center justify-center gap-3 animate-in slide-in-from-bottom-4">
            <CheckCircle2 size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Intent Registered</span>
          </div>
        ) : (
          <button
            onClick={() => demandMutation.mutate()}
            disabled={demandMutation.isPending}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-elevation-1 hover:shadow-elevation-2 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {demandMutation.isPending ? <Loader className="animate-spin" size={16} /> : 'Notify Me When Added'}
          </button>
        )}
      </div>
    </div>
  );
}
