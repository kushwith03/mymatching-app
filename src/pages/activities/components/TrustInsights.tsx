import { ShieldCheck } from 'lucide-react';

interface TrustInsightsProps {
  activityData: any;
}

export default function TrustInsights({ activityData }: TrustInsightsProps) {
  return (
    <section className="flex items-center justify-between p-10 bg-white border border-gray-100 rounded-lg shadow-sm relative overflow-hidden group hover:border-trust-green/20 transition-all">
      <div className="flex items-center gap-8 relative z-10">
        <div className="w-24 h-24 rounded-lg bg-trust-green flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-trust-green/20 transform -rotate-3 group-hover:rotate-0 transition-transform uppercase">
          {activityData.host_display_name?.slice(0, 2) || activityData.host_username?.slice(0, 2) || 'H'}
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Marketplace Organizer</p>
          <div className="flex flex-col">
            <p className="text-3xl font-black text-foreground tracking-tight leading-none uppercase">{activityData.host_display_name || 'Anonymous'}</p>
            <p className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mt-1.5">@{activityData.host_username || 'user'}</p>
          </div>
          <div className="flex items-center gap-2 text-trust-green">
            <ShieldCheck size={20} />
            <span className="text-sm font-black uppercase tracking-widest">
              {parseFloat(activityData.host_reliability_score || 0) >= 4.8 ? 'Elite Member' : 'Trusted Member'}
            </span>
          </div>
        </div>
      </div>
      <div className="text-right space-y-1 relative z-10 bg-white/80 backdrop-blur-sm p-4 rounded-lg">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Reliability Score</p>
        <p className="text-5xl font-black text-trust-green tracking-tighter">
          {parseFloat(activityData.host_reliability_score || 5.0).toFixed(2)}
        </p>
      </div>
      <ShieldCheck className="absolute -right-12 -bottom-12 text-black/[0.02] rotate-12" size={300} />
    </section>
  );
}
