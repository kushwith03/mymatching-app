import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  ShieldCheck, History, TrendingUp, 
  CheckCircle2, ShieldAlert, Star 
} from 'lucide-react';
import { useTrustOutcomes, useTrustRestrictions } from '@/hooks/useTrustInsights';
import ReviewPrompt from '@/pages/activities/ReviewPrompt';

export default function TrustDashboard() {
  const { data: trustData, isLoading: isTrustLoading } = useQuery({
    queryKey: ['trust-profile'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me');
      return data.profile;
    },
  });

  const { data: historyData, isLoading: isHistoryLoading } = useQuery({
    queryKey: ['trust-history'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me/history');
      return data.history;
    },
  });

  const { data: outcomesData } = useTrustOutcomes();
  const { data: restrictionsData } = useTrustRestrictions();

  if (isTrustLoading || isHistoryLoading) return <div className="p-12 animate-pulse text-trust-blue font-medium">Loading reputation data...</div>;

  const { reliability_score, tier, completed_activities_count, no_show_count, attendance_rate, identity_tier } = trustData;

  const getTierConfig = (tier: string) => {
    switch (tier) {
      case 'NEW_MEMBER': return { label: 'New Member', color: 'text-gray-400', bg: 'bg-gray-50', border: 'border-gray-100', next: 'Reliable Member', nextThreshold: 3 };
      case 'RELIABLE_MEMBER': return { label: 'Reliable Member', color: 'text-trust-green', bg: 'bg-trust-green/5', border: 'border-trust-green/10', next: 'Trusted Member', nextThreshold: 10 };
      case 'TRUSTED_MEMBER': return { label: 'Trusted Member', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', next: 'Elite Member', nextThreshold: 25 };
      case 'ELITE_MEMBER': return { label: 'Elite Member', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', next: null, nextThreshold: null };
      default: return { label: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-50', border: 'border-gray-100', next: null, nextThreshold: null };
    }
  };

  const tierConfig = getTierConfig(tier);

  return (
    <div className="w-full min-h-screen">
      <header className="px-12 py-8 bg-white border-b border-gray-100">
        <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Trust Dashboard</h1>
        <p className="text-trust-blue mt-1 font-bold text-xs uppercase tracking-widest opacity-60">Reputation Management & Performance</p>
      </header>

      <div className="p-12 space-y-12">
        {/* Review Section */}
        <ReviewPrompt />

        {/* Restrictions Banner */}
        {restrictionsData?.length > 0 && (
          <div className="p-8 bg-red-50 border border-red-100 rounded-lg flex gap-6 items-start animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="w-14 h-14 rounded-lg bg-white flex items-center justify-center text-trust-red shrink-0 shadow-sm">
              <ShieldAlert size={28} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-trust-red uppercase tracking-tight">Account Restricted</h3>
              <p className="text-sm text-red-800 font-medium leading-relaxed">
                {restrictionsData[0].reason}. Your ability to join new activities is limited until {new Date(restrictionsData[0].expires_at).toLocaleString()}.
              </p>
            </div>
          </div>
        )}

        {/* Top Grid: Tier & Score */}
        <div className="grid grid-cols-12 gap-8">
          <div className={`col-span-8 p-10 rounded-lg border ${tierConfig.border} ${tierConfig.bg} flex flex-col justify-between relative overflow-hidden shadow-sm`}>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className={tierConfig.color} size={24} />
                <span className={`text-sm font-black uppercase tracking-[0.2em] ${tierConfig.color}`}>{tierConfig.label}</span>
              </div>
              <h2 className="text-7xl font-black text-foreground mb-10 tracking-tighter">
                {reliability_score.toFixed(2)}
                <span className="text-2xl text-trust-blue font-black ml-4 opacity-30">/ 5.00</span>
              </h2>
              
              {tierConfig.next && (
                <div className="max-w-md space-y-4">
                  <div className="flex justify-between items-end text-[10px] font-black uppercase tracking-widest">
                    <span className="text-trust-blue">Next: {tierConfig.next}</span>
                    <span className="text-foreground">{completed_activities_count} / {tierConfig.nextThreshold} XP</span>
                  </div>
                  <div className="h-4 bg-white/50 rounded-full overflow-hidden border border-black/5 p-1">
                    <div 
                      className="h-full bg-trust-green rounded-full transition-all duration-1000 shadow-sm shadow-trust-green/20" 
                      style={{ width: `${Math.min(100, (completed_activities_count / tierConfig.nextThreshold) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <ShieldCheck className="absolute -right-16 -bottom-16 text-black/[0.02] rotate-12" size={400} />
          </div>

          {/* Identity Trust Column */}
          <div className="col-span-4 p-10 bg-white border border-gray-100 rounded-lg shadow-sm space-y-8">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-trust-blue uppercase tracking-[0.3em]">Identity Trust</p>
              <p className="text-xl font-black text-foreground uppercase tracking-tight">Tier {identity_tier} Verified</p>
            </div>
            
            <div className="space-y-4">
              {[
                { label: 'Google Identity', level: 0, checked: true },
                { label: 'Phone Number', level: 1, checked: trustData.phone_number || identity_tier >= 1 },
                { label: 'Government ID', level: 2, checked: identity_tier >= 2, upcoming: true },
              ].map((step, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                   <div className="flex items-center gap-3">
                     <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                       step.checked ? 'bg-trust-green border-trust-green text-white' : 'bg-white border-gray-200 text-gray-300'
                     }`}>
                       {step.checked ? <ShieldCheck size={12} strokeWidth={4} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                     </div>
                     <span className={`text-xs font-black uppercase tracking-widest ${step.checked ? 'text-foreground' : 'text-gray-400'}`}>
                        {step.label}
                     </span>
                   </div>
                   {step.upcoming && !step.checked && (
                     <span className="text-[8px] font-black bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full border border-purple-100 opacity-0 group-hover:opacity-100 transition-opacity">
                        Coming Soon
                     </span>
                   )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-50">
               <p className="text-[9px] font-bold text-gray-400 leading-relaxed uppercase tracking-tighter">
                  Tier 2 verification will be available for high-stakes activities in a future update.
               </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-8">
          {[
            { label: 'Activities Done', value: completed_activities_count, icon: ShieldCheck, color: 'text-trust-green' },
            { label: 'Host Quality', value: parseFloat(trustData.host_rating || 0).toFixed(1), icon: Star, color: 'text-amber-400' },
            { label: 'Participation', value: parseFloat(trustData.participant_rating || 0).toFixed(1), icon: Star, color: 'text-trust-blue' },
            { label: 'Marketplace Penalties', value: no_show_count, icon: ShieldAlert, color: 'text-trust-red' },
          ].map((stat, idx) => (
            <div key={idx} className="p-8 bg-white border border-gray-100 rounded-lg flex items-center gap-6 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-14 h-14 rounded-lg ${stat.color.replace('text-', 'bg-')}/10 flex items-center justify-center ${stat.color} shrink-0`}>
                <stat.icon size={28} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                <p className="text-3xl font-black text-foreground leading-none">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* History & Outcomes Section */}
        <div className="grid grid-cols-12 gap-8">
           {/* Outcomes */}
          <section className="col-span-12 lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-trust-blue" size={24} />
              <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Marketplace Record</h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {outcomesData?.length > 0 ? (
                outcomesData.map((outcome: any) => (
                  <div key={outcome.id} className="p-6 bg-white border border-gray-100 rounded-lg flex items-center justify-between shadow-sm group hover:border-trust-green/20 transition-all">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Activity Instance</p>
                      <p className="text-lg font-bold text-foreground truncate max-w-[240px]">{outcome.activity_title}</p>
                    </div>
                    <div className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.1em] shadow-sm ${
                      outcome.outcome === 'ATTENDED' ? 'bg-trust-green text-white' :
                      outcome.outcome === 'NO_SHOW' ? 'bg-trust-red text-white' : 'bg-gray-100 text-trust-blue'
                    }`}>
                      {outcome.outcome.replace('_', ' ')}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-16 text-center text-trust-blue font-bold uppercase tracking-widest opacity-30 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                  Zero records found
                </div>
              )}
            </div>
          </section>

          {/* History */}
          <section className="col-span-12 lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3">
              <History className="text-trust-blue" size={24} />
              <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Audit Trail</h2>
            </div>
            <div className="bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm">
              <div className="divide-y divide-gray-50">
                {historyData?.length > 0 ? (
                  historyData.map((event: any) => (
                    <div key={event.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors group">
                      <div className="flex items-center gap-6">
                        <div className={`w-3 h-3 rounded-full transition-all group-hover:scale-125 shadow-sm ${event.points_delta >= 0 ? 'bg-trust-green' : 'bg-trust-red'}`} />
                        <div>
                          <p className="text-base font-black text-foreground uppercase tracking-tight">{event.event_type.replace(/_/g, ' ')}</p>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{new Date(event.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-xl font-black ${event.points_delta >= 0 ? 'text-trust-green' : 'text-trust-red'} tracking-tighter`}>
                          {event.points_delta >= 0 ? '+' : ''}{parseFloat(event.points_delta).toFixed(2)}
                        </p>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1">Score: {parseFloat(event.new_score).toFixed(2)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-16 text-center text-trust-blue font-black uppercase tracking-[0.2em] opacity-30">No history events</div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
