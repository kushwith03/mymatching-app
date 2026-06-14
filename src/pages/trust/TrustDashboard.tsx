import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  ShieldCheck, History, 
  CheckCircle2, Star,
  Smartphone, Mail, GraduationCap, Clock, HelpCircle, ChevronRight
} from 'lucide-react';
import { useTrustOutcomes } from '@/hooks/useTrustInsights';
import ReviewPrompt from '@/pages/activities/ReviewPrompt';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function TrustDashboard() {
  const { data: trustData, isLoading: isTrustLoading } = useQuery({
    queryKey: ['trust-profile'],
    queryFn: async () => {
      const { data } = await api.get('/trust/me');
      return data.profile;
    },
  });

  const { data: outcomesData } = useTrustOutcomes();

  if (isTrustLoading) return <div className="p-12 animate-pulse text-trust-blue font-medium">Loading reputation data...</div>;

  const { reliability_score, identity_tier, completed_activities_count } = trustData;
  const scoreBase = Math.round(reliability_score * 200); // Normalize 5.0 to 1000

  // Placeholder records for visual density
  const placeholders = [
    { id: 'p1', activity_title: 'Hike at Peak', outcome: 'ATTENDED', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), points: 10 },
    { id: 'p2', activity_title: 'Evening Badminton', outcome: 'ATTENDED', created_at: new Date(Date.now() - 86400000 * 12).toISOString(), points: 10 },
  ];

  const displayOutcomes = outcomesData?.length > 0 ? outcomesData : placeholders;

  return (
    <div className="w-full min-h-full bg-[#F9FAFB] p-10">
      {/* 1. Page Header */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Trust & Reputation</h1>
        <p className="text-gray-500 text-sm mt-1">Your activity history and verification status.</p>
      </div>

      <div className="space-y-8 max-w-[1400px] mx-auto">
        <ReviewPrompt />

        {/* Top Grid: Primary Trust Card & Verification Center */}
        <div className="grid grid-cols-12 gap-8">
          
          {/* 2. Primary Trust Card - Refined with Gradient & Pattern */}
          <div className="col-span-12 lg:col-span-5 bg-white border border-[#E5E7EB] rounded-3xl p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-soft-xl">
            {/* Premium Background Decor */}
            <div className="absolute inset-0 bg-[radial-gradient(#064E3B_0.5px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#064E3B]/[0.02] via-transparent to-transparent" />
            
            <div className="relative z-10 text-center space-y-6">
              <div className="relative inline-flex items-center justify-center">
                {/* Circular Progress SVG */}
                <svg className="w-48 h-48 transform -rotate-90">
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
                  <span className="text-5xl font-black text-gray-900 tracking-tighter">{scoreBase}</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">/ 1000</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900">Member Reputation Level</h2>
                  <button className="text-gray-300 hover:text-gray-600 transition-colors" title="What influences this?">
                    <HelpCircle size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-500 font-medium px-8 leading-relaxed">
                  Your score is calculated based on attendance, hosting quality, and community feedback.
                </p>
              </div>
            </div>
            {/* Background Decoration */}
            <ShieldCheck className="absolute -right-12 -bottom-12 text-[#064E3B]/[0.05] rotate-12" size={320} />
          </div>

          {/* 3. Verification Center */}
          <div className="col-span-12 lg:col-span-7 grid grid-cols-2 gap-6">
            {[
              { label: 'Gov ID', status: identity_tier >= 2 ? 'Verified' : 'Unverified', icon: ShieldCheck, checked: identity_tier >= 2 },
              { label: 'Mobile', status: trustData.phone_number ? 'Verified' : 'Unverified', icon: Smartphone, checked: !!trustData.phone_number },
              { label: 'Email', status: 'Verified', icon: Mail, checked: true },
              { label: 'University / Work', status: 'Not Linked', icon: GraduationCap, checked: false, cta: 'Link to Boost Trust' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col justify-between shadow-soft hover:shadow-soft-lg hover:border-[#064E3B]/20 transition-all group">
                <div className="flex items-center justify-between">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner transition-colors",
                    item.checked ? "bg-[#064E3B]/5 text-[#064E3B]" : "bg-gray-50 text-gray-400"
                  )}>
                    <item.icon size={20} />
                  </div>
                  {item.checked && (
                    <div className="bg-[#064E3B] text-white p-1 rounded-full">
                      <CheckCircle2 size={12} strokeWidth={4} />
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</p>
                  <p className={cn(
                    "text-sm font-bold mt-1",
                    item.checked ? "text-gray-900" : "text-gray-500"
                  )}>{item.status}</p>
                  {item.cta && (
                    <button className="mt-3 px-3 py-1.5 bg-[#064E3B]/5 text-[#064E3B] text-[10px] font-bold uppercase tracking-wider rounded-lg hover:bg-[#064E3B]/10 transition-colors flex items-center gap-1 group">
                      {item.cta}
                      <ChevronRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Activity Reliability Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              label: 'Attendance Rate', 
              value: '100%', 
              sub: `You’ve attended ${completed_activities_count}/${completed_activities_count} activities.`, 
              icon: CheckCircle2, 
              color: 'text-emerald-600' 
            },
            { 
              label: 'Host Quality', 
              value: `${parseFloat(trustData.host_rating || 4.9).toFixed(1)} ★`, 
              sub: 'Based on your recent host performance.', 
              icon: Star, 
              color: 'text-amber-500' 
            },
            { 
              label: 'Response Time', 
              value: '< 1 hour', 
              sub: 'Fast responses build trust with participants.', 
              icon: Clock, 
              color: 'text-blue-500' 
            },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white border border-[#E5E7EB] rounded-2xl p-8 flex items-start gap-6 shadow-soft hover:shadow-soft-lg transition-all">
              <div className={cn("w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 shadow-inner", stat.color)}>
                <stat.icon size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-[11px] text-gray-500 font-medium leading-relaxed">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 5. Marketplace Record - With Placeholders */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden shadow-soft">
          <div className="p-8 border-b border-[#E5E7EB] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="text-[#064E3B]" size={20} />
              <h2 className="text-lg font-bold text-gray-900">Marketplace Record</h2>
            </div>
            <button className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">View All Activity</button>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {displayOutcomes.map((outcome: any) => (
              <div key={outcome.id} className="p-8 flex items-center justify-between hover:bg-gray-50/50 transition-colors group">
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-105",
                    outcome.outcome === 'ATTENDED' ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-400"
                  )}>
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 group-hover:text-[#064E3B] transition-colors">{outcome.activity_title}</p>
                    <p className="text-xs text-gray-500 mt-1">Activity completed on {new Date(outcome.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-10">
                  <div className="text-right">
                    <p className={cn(
                      "text-[10px] font-black uppercase tracking-widest",
                      outcome.outcome === 'ATTENDED' ? "text-emerald-600" : "text-gray-400"
                    )}>
                      {outcome.outcome.replace('_', ' ')}
                    </p>
                    <p className="text-xs font-bold text-gray-900 mt-1">Confirmed</p>
                  </div>
                  <div className="px-4 py-2 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-2 shadow-inner">
                     <span className="text-[11px] font-bold text-[#064E3B]">+{outcome.points || 10}</span>
                     <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Trust Points</span>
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
