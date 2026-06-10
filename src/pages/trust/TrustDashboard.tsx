import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ShieldCheck, History, TrendingUp, Info, Activity, AlertCircle, XCircle } from 'lucide-react';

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

  if (isTrustLoading || isHistoryLoading) return <div className="p-8 animate-pulse text-trust-blue font-medium">Loading reputation data...</div>;

  const { reliability_score, tier, completed_activities_count, no_show_count, late_cancel_count, attendance_rate } = trustData;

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
    <div className="max-w-5xl mx-auto p-8 space-y-12">
      <header>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Trust Dashboard</h1>
        <p className="text-trust-blue mt-2 font-medium">Your professional reputation in the marketplace.</p>
      </header>

      {/* Top Grid: Tier & Score */}
      <div className="grid grid-cols-3 gap-8">
        <div className={`col-span-2 p-8 rounded-[32px] border ${tierConfig.border} ${tierConfig.bg} flex flex-col justify-between relative overflow-hidden`}>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className={tierConfig.color} size={20} />
              <span className={`text-xs font-bold uppercase tracking-widest ${tierConfig.color}`}>{tierConfig.label}</span>
            </div>
            <h2 className="text-5xl font-black text-foreground mb-8">
              {reliability_score.toFixed(2)}
              <span className="text-xl text-trust-blue font-bold ml-2">/ 5.00</span>
            </h2>
            
            {tierConfig.next && (
              <div className="space-y-3">
                <div className="flex justify-between items-end text-xs font-bold uppercase tracking-tighter">
                  <span className="text-trust-blue">Progress to {tierConfig.next}</span>
                  <span className="text-foreground">{completed_activities_count} / {tierConfig.nextThreshold} Activities</span>
                </div>
                <div className="h-3 bg-white/50 rounded-full overflow-hidden border border-black/5">
                  <div 
                    className="h-full bg-trust-green transition-all duration-1000" 
                    style={{ width: `${(completed_activities_count / tierConfig.nextThreshold) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          
          {/* Decorative background icon */}
          <ShieldCheck className="absolute -right-8 -bottom-8 text-black/[0.03] rotate-12" size={240} />
        </div>

        <div className="p-8 bg-white border border-gray-100 rounded-[32px] shadow-sm flex flex-col justify-center text-center space-y-2">
          <p className="text-sm font-bold text-trust-blue uppercase tracking-widest">Attendance Rate</p>
          <p className="text-6xl font-black text-trust-green tracking-tighter">{attendance_rate}%</p>
          <div className="pt-4">
             <div className="flex items-center justify-center gap-1.5 text-trust-green bg-trust-green/5 py-1 px-3 rounded-full text-[10px] font-bold uppercase mx-auto w-fit">
               <TrendingUp size={12} /> High Reliability
             </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: 'Completed', value: completed_activities_count, icon: Activity, color: 'text-trust-green' },
          { label: 'No-Shows', value: no_show_count, icon: XCircle, color: 'text-trust-red' },
          { label: 'Late Cancels', value: late_cancel_count, icon: AlertCircle, color: 'text-amber-600' },
          { label: 'Verified', value: 'Yes', icon: ShieldCheck, color: 'text-trust-blue' },
        ].map((stat, idx) => (
          <div key={idx} className="p-6 bg-white border border-gray-50 rounded-2xl flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl ${stat.color.replace('text-', 'bg-')}/10 flex items-center justify-center ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-foreground leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* History & Info */}
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <History className="text-trust-blue" size={20} />
            <h2 className="text-xl font-bold text-foreground">Reputation History</h2>
          </div>
          <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden">
            <div className="divide-y divide-gray-50">
              {historyData?.length > 0 ? (
                historyData.map((event: any) => (
                  <div key={event.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${event.points_delta >= 0 ? 'bg-trust-green' : 'bg-trust-red'}`} />
                      <div>
                        <p className="text-sm font-bold text-foreground capitalize">{event.event_type.replace(/_/g, ' ').toLowerCase()}</p>
                        <p className="text-xs text-gray-400 font-medium">{new Date(event.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-black ${event.points_delta >= 0 ? 'text-trust-green' : 'text-trust-red'}`}>
                        {event.points_delta >= 0 ? '+' : ''}{parseFloat(event.points_delta).toFixed(2)}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">New Score: {parseFloat(event.new_score).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-trust-blue font-medium italic">No trust events recorded yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Info className="text-trust-blue" size={20} />
            <h2 className="text-xl font-bold text-foreground">Reputation Rules</h2>
          </div>
          <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl space-y-6">
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-trust-green/10 flex items-center justify-center text-trust-green shrink-0 text-xs font-bold">+</div>
                <div>
                  <p className="text-sm font-bold text-foreground">Positive Action</p>
                  <p className="text-xs text-trust-blue">Completing activities and hosting increases your reliability score.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-trust-red/10 flex items-center justify-center text-trust-red shrink-0 text-xs font-bold">-</div>
                <div>
                  <p className="text-sm font-bold text-foreground">Marketplace Penalties</p>
                  <p className="text-xs text-trust-blue">No-shows and late cancellations result in significant score drops.</p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-gray-100 text-[10px] font-medium text-trust-blue leading-relaxed">
              Maintain a score above 4.50 to unlock <strong>Priority Join</strong> status for high-demand activities.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
