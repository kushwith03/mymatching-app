import { useUserGamification } from '@/hooks/useGamification';
import BadgeIcon from '@/components/shared/BadgeIcon';
import { Award, Zap, Flame } from 'lucide-react';

interface GamificationBannerProps {
  userId: string;
}

export default function GamificationBanner({ userId }: GamificationBannerProps) {
  const { data, isLoading } = useUserGamification(userId);

  if (isLoading) return <div className="h-24 bg-white animate-pulse rounded-3xl" />;
  if (!data || !data.profile) return null;

  const { profile, badges } = data;
  const levelProgress = (profile.xp % 100);

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#064E3B]/5 to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        
        {/* Level and XP */}
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#064E3B] to-[#043427] flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-[#064E3B]/20 relative">
            {profile.level}
            {profile.is_elite && (
              <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 w-6 h-6 rounded-full flex items-center justify-center shadow-sm">
                <Award size={12} fill="currentColor" />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
              Level {profile.level} Explorer
              {profile.is_elite && (
                <span className="px-2 py-0.5 bg-yellow-50 text-yellow-700 text-[9px] uppercase tracking-wider font-black rounded-md">Elite</span>
              )}
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#064E3B] rounded-full" 
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-gray-500">{profile.xp} XP</span>
            </div>
          </div>
        </div>

        {/* Streaks and Stats */}
        <div className="flex gap-6 border-l border-gray-100 pl-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
              <Flame size={16} />
              <span className="font-bold text-xl leading-none">{profile.current_streak}</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Streak</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
              <Zap size={16} />
              <span className="font-bold text-xl leading-none">{profile.longest_streak}</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Best Streak</p>
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Earned Badges</p>
            <div className="flex gap-2">
              {badges.slice(0, 5).map(badge => (
                <div 
                  key={badge.id}
                  className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center group relative cursor-help"
                >
                  <BadgeIcon type={badge.badge_type} size={20} />
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none">
                    <p className="font-bold">{badge.name}</p>
                    <p className="text-gray-300 text-[10px]">{badge.description}</p>
                  </div>
                </div>
              ))}
              {badges.length > 5 && (
                <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                  +{badges.length - 5}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
