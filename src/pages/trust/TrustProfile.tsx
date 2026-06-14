import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTrustProfile } from '@/hooks/useTrustProfile';
import { useTrustOutcomes } from '@/hooks/useTrustInsights';
import { 
  ShieldCheck, History, CheckCircle2, Star, 
  Mail, Smartphone, 
  Flag, ChevronLeft, Calendar, Award
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReportUserModal from '@/components/trust/ReportUserModal';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function TrustProfile() {
  const { username } = useParams<{ username: string }>();
  const { data: profile, isLoading, error } = useTrustProfile(username, 'username');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  
  useTrustOutcomes(profile?.id);

  if (isLoading) return (

    <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB]">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-4 border-[#064E3B] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-[#064E3B] font-bold uppercase tracking-widest text-[10px]">Loading Trust Resume...</p>
      </div>
    </div>
  );

  if (error || !profile) return (
    <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB] p-12">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
          <ShieldCheck size={40} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight uppercase">Profile Not Found</h1>
          <p className="text-gray-500 font-medium leading-relaxed">
            The requested trust profile could not be located in our registry.
          </p>
        </div>
        <Link to="/" className="inline-block bg-[#064E3B] text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-[#064E3B]/20">
          Back to Explore
        </Link>
      </div>
    </div>
  );

  const joinDate = new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const scoreBase = Math.round(profile.reliability_score * 200);

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB] overflow-y-auto custom-scrollbar">
      {/* Centrally Aligned Container */}
      <div className="max-w-[1000px] mx-auto p-4 lg:p-12 space-y-6 lg:space-y-10 pb-24 lg:pb-12">
        
        {/* Navigation Back */}
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#064E3B] transition-colors group px-2">
          <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Explore</span>
        </Link>

        {/* 1. Profile Header (The Identity) */}
        <div className="bg-white border border-[#E5E7EB] rounded-[32px] lg:rounded-[40px] p-8 lg:p-12 shadow-soft-xl relative overflow-hidden">
           {/* Trust Level Banner - Responsive Position */}
           <div className="absolute top-0 right-0 p-4 lg:p-8">
              <div className="px-4 py-1.5 lg:px-5 lg:py-2 bg-gradient-to-r from-[#064E3B] to-[#064E3B]/80 text-white rounded-xl lg:rounded-2xl shadow-lg flex items-center gap-2">
                 <Award size={14} className="lg:size-4" />
                 <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                    {profile.tier?.replace('_', ' ') || 'Silver'}
                 </span>
              </div>
           </div>

           <div className="flex flex-col items-center text-center space-y-6 lg:space-y-8 relative z-10 pt-4 lg:pt-0">
              <div className="relative">
                <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-gray-50 border-[4px] lg:border-[6px] border-white shadow-2xl flex items-center justify-center text-3xl lg:text-4xl font-bold text-[#064E3B] uppercase overflow-hidden">
                  {profile.display_name?.slice(0, 1)}
                </div>
                {profile.identity_tier >= 2 && (
                  <div className="absolute -bottom-1 -right-1 lg:-bottom-2 lg:-right-2 bg-white p-1 lg:p-1.5 rounded-full shadow-lg border border-gray-100">
                    <CheckCircle2 size={20} className="lg:size-6 text-[#064E3B] fill-[#064E3B]/10" />
                  </div>
                )}
              </div>

              <div className="space-y-2 lg:space-y-3">
                <div className="flex flex-col lg:flex-row items-center justify-center gap-2 lg:gap-3">
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight uppercase">{profile.display_name}</h1>
                  {profile.identity_tier >= 2 && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                      <ShieldCheck size={12} />
                      <span className="text-[8px] font-bold uppercase tracking-wider">Gov ID Verified</span>
                    </div>
                  )}
                </div>
                <p className="text-[11px] lg:text-sm font-medium text-gray-400 uppercase tracking-widest leading-none">@{profile.username}</p>
              </div>

              <div className="w-full grid grid-cols-3 gap-4 lg:gap-10 pt-6 max-w-2xl border-t border-gray-50">
                 <div className="space-y-1">
                   <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined</p>
                   <p className="text-[11px] lg:text-base font-bold text-gray-900 uppercase">{joinDate.split(' ')[0]}</p>
                 </div>
                 <div className="space-y-1 border-x border-gray-50 px-1">
                   <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Done</p>
                   <p className="text-[11px] lg:text-base font-bold text-gray-900">{profile.completed_activities_count}</p>
                 </div>
                 <div className="space-y-1">
                   <p className="text-[8px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">Reliability</p>
                   <p className="text-[11px] lg:text-base font-bold text-[#064E3B]">{profile.attendance_rate}%</p>
                 </div>
              </div>
           </div>

           <ShieldCheck className="absolute -left-12 -bottom-12 text-[#064E3B]/[0.02] -rotate-12 hidden lg:block" size={300} />
        </div>

        {/* 2. The Trust Portfolio */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
           
           {/* Left: Bio & Verifications */}
           <div className="order-1 lg:col-span-7 space-y-6 lg:space-y-8">
              <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 shadow-soft space-y-6">
                 <h3 className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Trust Portfolio</h3>
                 <p className="text-sm lg:text-base text-gray-600 font-medium leading-relaxed italic">
                    "I joined MyMatching to find reliable people for outdoor activities and study groups. I value punctuality and respect in every meetup."
                 </p>
                 
                 <div className="pt-6 border-t border-gray-50 flex flex-wrap gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100 text-gray-400">
                       <Mail size={14} className="text-[#064E3B]" />
                       <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">Email Verified</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100 text-gray-400">
                       <Smartphone size={14} className={cn(profile.phone_number && "text-[#064E3B]")} />
                       <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">Mobile Linked</span>
                    </div>
                 </div>
              </div>

              {/* Host vs Guest Stats */}
              <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-1 shadow-soft grid grid-cols-2 overflow-hidden">
                 <div className="p-6 lg:p-8 border-r border-gray-50 text-center space-y-2">
                    <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">As a Host</p>
                    <div className="flex items-center justify-center gap-1.5 text-gray-900 font-bold">
                       <Star size={16} className="lg:size-4.5 text-amber-400 fill-amber-400" />
                       <span className="text-lg lg:text-xl">4.9</span>
                    </div>
                    <p className="text-[8px] lg:text-[10px] font-bold text-gray-400 uppercase">12 Reviews</p>
                 </div>
                 <div className="p-6 lg:p-8 text-center space-y-2">
                    <p className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-widest">As a Guest</p>
                    <div className="flex items-center justify-center gap-1.5 text-gray-900 font-bold">
                       <Star size={16} className="lg:size-4.5 text-amber-400 fill-amber-400" />
                       <span className="text-lg lg:text-xl">5.0</span>
                    </div>
                    <p className="text-[8px] lg:text-[10px] font-bold text-gray-400 uppercase">24 Reviews</p>
                 </div>
              </div>
           </div>

           {/* Right: Actions & Score */}
           <div className="order-2 lg:col-span-5 space-y-6 lg:space-y-8">
              <div className="bg-[#064E3B] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 text-white shadow-soft-xl space-y-6 relative overflow-hidden">
                 <div className="relative z-10 space-y-6">
                    <div>
                       <p className="text-[9px] lg:text-[10px] font-black text-white/40 uppercase tracking-widest">Reliability Score</p>
                       <p className="text-4xl lg:text-5xl font-black tracking-tighter mt-1">{scoreBase}<span className="text-base opacity-30 ml-2">/ 1000</span></p>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${(scoreBase/1000)*100}%` }} />
                    </div>
                    <p className="text-[9px] lg:text-[10px] font-medium text-white/60 leading-relaxed uppercase tracking-wider">
                       Top 10% Reliable Member. This user has never missed a confirmed intent.
                    </p>
                 </div>
                 <Award className="absolute -right-8 -bottom-8 text-white/[0.03] rotate-12" size={160} />
              </div>

              <div className="flex flex-col gap-3 lg:gap-4">
                 <button className="w-full py-4 bg-white border border-[#E5E7EB] text-gray-900 rounded-2xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-soft hover:bg-gray-50 transition-all flex items-center justify-center gap-3">
                    <History size={16} className="text-gray-400" />
                    History
                 </button>
                 <button 
                    onClick={() => setIsReportModalOpen(true)}
                    className="w-full py-4 bg-white border border-red-50 text-red-500 rounded-2xl font-bold text-[10px] lg:text-xs uppercase tracking-widest shadow-soft hover:bg-red-50 transition-all flex items-center justify-center gap-3"
                 >
                    <Flag size={16} className="text-red-300" />
                    Report Profile
                 </button>
              </div>
           </div>

        </div>

        {/* 3. Recent Activity & Trust Endorsements */}
        <div className="space-y-6 lg:space-y-8 pt-4 lg:pt-0">
           <div className="flex items-center gap-3 text-gray-400 px-2">
              <CheckCircle2 size={18} />
              <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">Trust Endorsements</h3>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {[
                { name: 'Rahul S.', score: 940, text: 'Reliable, brought great energy to the trek!', date: 'Hike at Peak' },
                { name: 'Sarah K.', score: 880, text: 'Excellent communication and punctual.', date: 'Evening Badminton' },
              ].map((review, idx) => (
                <div key={idx} className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft space-y-4 hover:border-[#064E3B]/20 transition-all">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#064E3B] font-bold text-xs shadow-inner">
                            {review.name[0]}
                         </div>
                         <div>
                            <p className="text-[11px] lg:text-xs font-bold text-gray-900 uppercase">{review.name}</p>
                            <p className="text-[9px] font-bold text-[#064E3B] uppercase tracking-wider">Score: {review.score}</p>
                         </div>
                      </div>
                      <div className="flex gap-0.5">
                         {[1,2,3,4,5].map(s => <Star key={idx+s} size={10} className="lg:size-3 text-amber-400 fill-amber-400" />)}
                      </div>
                   </div>
                   <p className="text-xs lg:text-sm text-gray-600 font-medium italic leading-relaxed">"{review.text}"</p>
                   <div className="pt-2">
                      <p className="text-[9px] lg:text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                         <Calendar size={12} />
                         {review.date}
                      </p>
                   </div>
                </div>
              ))}
           </div>
        </div>

      </div>

      {/* 4. Safety Modals */}
      <ReportUserModal 
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        reportedUserId={profile.id}
        reportedUserName={profile.display_name}
      />
    </div>
  );
}
