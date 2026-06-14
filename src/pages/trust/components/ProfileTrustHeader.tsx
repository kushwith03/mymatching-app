import { ShieldCheck, Award, CheckCircle2 } from 'lucide-react';

interface ProfileTrustHeaderProps {
  profile: any;
  joinDate: string;
}

export default function ProfileTrustHeader({ profile, joinDate }: ProfileTrustHeaderProps) {
  return (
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
  );
}
