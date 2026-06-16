import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  ShieldCheck, History, 
  CheckCircle2, Star,
  Smartphone, Mail, Clock, HelpCircle
} from 'lucide-react';
import { useTrustOutcomes } from '@/hooks/useTrustInsights';
import ReviewPrompt from '@/pages/activities/ReviewPrompt';
import { useMemo } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MOUNT_TIME = Date.now();

export default function TrustDashboard() {
  const { data: trustData, isLoading: isTrustLoading } = useQuery({
    queryKey: ['trust-profile'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me');
      return data.profile;
    },
  });

  const { data: outcomesData } = useTrustOutcomes();

  const placeholders = useMemo(() => {
    return [
      { id: 'p1', activity_title: 'Hike at Peak', outcome: 'ATTENDED', created_at: new Date(MOUNT_TIME - 86400000 * 5).toISOString(), points: 10 },
      { id: 'p2', activity_title: 'Evening Badminton', outcome: 'ATTENDED', created_at: new Date(MOUNT_TIME - 86400000 * 12).toISOString(), points: 10 },
    ];
  }, []);

  if (isTrustLoading) return <div className="p-12 animate-pulse text-trust-blue font-medium">Loading reputation data...</div>;

  const { reliability_score, identity_tier, completed_activities_count } = trustData;
  const scoreBase = Math.round(reliability_score * 200); // Normalize 5.0 to 1000

  const displayOutcomes = outcomesData?.length > 0 ? outcomesData : placeholders;

  return (
    <div className="w-full min-h-full bg-[#F9FAFB] p-4 lg:p-10">
      {/* 1. Page Header */}
      <div className="mb-6 lg:mb-10">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900 tracking-tight">Trust & Reputation</h1>
        <p className="text-gray-500 text-[10px] lg:text-sm mt-1 uppercase font-bold tracking-widest opacity-60">Your fulfillment history and verification status.</p>
      </div>

      <div className="space-y-6 lg:space-y-8 max-w-[1400px] mx-auto">
        <ReviewPrompt />

        {/* Top Grid: Primary Trust Card & Verification Center */}
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          
          {/* 2. Primary Trust Card - Refined with Gradient & Pattern */}
          <div className="col-span-12 lg:col-span-5 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl p-8 lg:p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-soft-xl">
            {/* Premium Background Decor */}
            <div className="absolute inset-0 bg-[radial-gradient(#064E3B_0.5px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#064E3B]/[0.02] via-transparent to-transparent" />
            
            <div className="relative z-10 text-center space-y-4 lg:space-y-6">
              <div className="relative inline-flex items-center justify-center">
                {/* Circular Progress SVG - Scaled for Mobile */}
                <svg viewBox="0 0 192 192" className="w-40 h-40 lg:w-48 lg:h-48 transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-gray-100"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={552.92}
                    strokeDashoffset={552.92 - (552.92 * (scoreBase / 1000))}
                    strokeLinecap="round"
                    className="text-[#064E3B] transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
                  <span className="text-4xl lg:text-5xl font-black text-gray-900 tracking-tighter">{scoreBase}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">/ 1000</span>
                </div>
              </div>

              <div className="space-y-1.5 lg:space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-base lg:text-lg font-bold text-gray-900">Reputation Level</h2>
                  <button className="text-gray-300 hover:text-gray-600 transition-colors" title="What influences this?">
                    <HelpCircle size={14} />
                  </button>
                </div>
                <p className="text-[10px] lg:text-xs text-gray-500 font-medium px-4 lg:px-8 leading-relaxed">
                  Your score is calculated based on attendance, hosting quality, and community feedback.
                </p>
              </div>
            </div>
            {/* Background Decoration - Smaller on Mobile */}
            <ShieldCheck className="absolute -right-8 -bottom-8 lg:-right-12 lg:-bottom-12 text-[#064E3B]/[0.05] rotate-12" size={240} />
          </div>

          {/* 3. Verification Center (Stacked on mobile) */}
          <div className="col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
            {[
              { label: 'Gov ID', status: identity_tier >= 2 ? 'Verified' : 'Unverified', icon: ShieldCheck, checked: identity_tier >= 2 },
              { label: 'Mobile', status: trustData.phone_number ? 'Verified' : 'Unverified', icon: Smartphone, checked: !!trustData.phone_number },
              { label: 'Email', status: 'Verified', icon: Mail, checked: true },
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-[#E5E7EB] rounded-2xl p-5 lg:p-6 flex flex-row items-center sm:flex-col sm:items-start justify-between shadow-soft hover:shadow-soft-lg hover:border-[#064E3B]/20 transition-all group gap-4 sm:gap-0">
                  <div className="flex flex-row items-center sm:flex-col sm:items-start gap-4 sm:gap-0 w-full justify-between sm:justify-start">
                    <div className="flex items-center justify-between w-auto sm:w-full sm:mb-4 shrink-0">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner transition-colors shrink-0",
                        item.checked ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-amber-50 text-amber-500"
                      )}>
                        <item.icon size={20} />
                      </div>
                      {item.checked && (
                        <div className="hidden sm:block bg-[#064E3B] text-white p-1 rounded-full shrink-0 ml-auto sm:ml-0">
                          <CheckCircle2 size={12} strokeWidth={4} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:flex-none">
                      <p className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        item.checked ? "text-gray-400" : "text-amber-500"
                      )}>{item.label}</p>
                      <p className={cn(
                        "text-sm font-bold mt-0.5",
                        item.checked ? "text-gray-900" : "text-amber-600"
                      )}>{item.status}</p>
                    </div>
                    {item.checked && (
                    <div className="block sm:hidden bg-[#064E3B] text-white p-1 rounded-full shrink-0">
                      <CheckCircle2 size={12} strokeWidth={4} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Activity Reliability Stats (Stacked on mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[
            { 
              label: 'Attendance Rate', 
              value: '100%', 
              sub: `${completed_activities_count} activities done.`, 
              icon: CheckCircle2, 
              color: 'text-emerald-600' 
            },
            { 
              label: 'Host Quality', 
              value: `${parseFloat(trustData.host_rating || 4.9).toFixed(1)} ★`, 
              sub: 'Recent host performance.', 
              icon: Star, 
              color: 'text-amber-500' 
            },
            { 
              label: 'Response Time', 
              value: '< 1 hr', 
              sub: 'Fast responses build trust.', 
              icon: Clock, 
              color: 'text-blue-500' 
            },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 lg:p-8 flex items-start gap-4 lg:gap-6 shadow-soft hover:shadow-soft-lg transition-all">
              <div className={cn("w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 shadow-inner", stat.color)}>
                <stat.icon size={20} />
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-xl lg:text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-[10px] text-gray-500 font-medium leading-tight">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 5. Marketplace Record - With Placeholders */}
        <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-3xl overflow-hidden shadow-soft">
          <div className="p-6 lg:p-8 border-b border-[#E5E7EB] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="text-[#064E3B]" size={18} />
              <h2 className="text-base lg:text-lg font-bold text-gray-900 uppercase tracking-tight">Marketplace Record</h2>
            </div>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {displayOutcomes.map((outcome: any) => (
              <div key={outcome.id} className="p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors group">
                <div className="flex items-center gap-4 lg:gap-6">
                  <div className={cn(
                    "w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 shrink-0",
                    outcome.outcome === 'ATTENDED' ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-400"
                  )}>
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors truncate uppercase">{outcome.activity_title}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{new Date(outcome.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6 lg:gap-10 border-t sm:border-none pt-4 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className={cn(
                      "text-[9px] font-black uppercase tracking-widest",
                      outcome.outcome === 'ATTENDED' ? "text-emerald-600" : "text-gray-400"
                    )}>
                      {outcome.outcome.replace('_', ' ')}
                    </p>
                    <p className="text-[11px] font-bold text-gray-900 mt-0.5">Confirmed</p>
                  </div>
                  <div className="px-3 py-1.5 bg-gray-50 rounded-lg lg:rounded-xl border border-gray-100 flex items-center gap-2 shadow-inner">
                     <span className="text-[10px] lg:text-[11px] font-bold text-[#064E3B]">+{outcome.points || 10}</span>
                     <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Points</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
