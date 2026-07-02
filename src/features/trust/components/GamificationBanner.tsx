import { useUserGamification } from "@/features/trust/hooks/useGamification";
import BadgeIcon from "@/components/ui/BadgeIcon";
import { Award, Zap, Flame } from "lucide-react";

interface GamificationBannerProps {
  userId: string;
}

export default function GamificationBanner({
  userId,
}: GamificationBannerProps) {
  const { data, isLoading } = useUserGamification(userId);

  if (isLoading)
    return <div className="h-24 bg-white animate-pulse rounded-3xl" />;
  if (!data || !data.profile) return null;

  const { profile, badges } = data;
  const levelProgress = profile.xp % 100;

  return (
    <div className="bg-surface border border-surface-dim rounded-2xl lg:rounded-[32px] p-6 shadow-elevation-1 overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/5 to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Level and XP */}
        <div className="flex items-center gap-5 w-full md:w-auto">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-primary/20 relative">
            {profile.level}
            {profile.is_elite && (
              <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 w-6 h-6 rounded-full flex items-center justify-center shadow-sm">
                <Award size={12} fill="currentColor" />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-text-primary text-lg flex items-center gap-2">
              Level {profile.level} Explorer
              {profile.is_elite && (
                <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] uppercase tracking-wider font-black rounded-md border border-amber-200">
                  Elite
                </span>
              )}
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-32 h-2 bg-canvas rounded-full overflow-hidden border border-surface-dim">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
              <span className="text-xs font-bold text-text-secondary opacity-60">
                {profile.xp} XP
              </span>
            </div>
          </div>
        </div>

        {/* Streaks and Stats */}
        <div className="flex gap-6 w-full md:w-auto border-t border-surface-dim md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-6 justify-around md:justify-start">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
              <Flame size={16} />
              <span className="font-bold text-xl leading-none">
                {profile.current_streak}
              </span>
            </div>
            <p className="text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-wider">
              Current Streak
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <Zap size={16} />
              <span className="font-bold text-xl leading-none">
                {profile.longest_streak}
              </span>
            </div>
            <p className="text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-wider">
              Best Streak
            </p>
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="flex flex-col gap-2 w-full md:w-auto border-t border-surface-dim md:border-t-0 pt-6 md:pt-0 items-center md:items-start">
            <p className="text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-wider">
              Earned Badges
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {badges.slice(0, 5).map((badge) => (
                <div
                  key={badge.id}
                  className="w-10 h-10 rounded-xl bg-canvas border border-surface-dim flex items-center justify-center group relative cursor-help"
                >
                  <BadgeIcon type={badge.badge_type} size={20} />

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-text-primary text-surface text-xs font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none shadow-elevation-2">
                    <p className="font-black uppercase tracking-tight">
                      {badge.name}
                    </p>
                    <p className="text-surface/80 text-[10px] font-medium leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
              ))}
              {badges.length > 5 && (
                <div className="w-10 h-10 rounded-xl bg-canvas border border-surface-dim flex items-center justify-center text-xs font-bold text-text-secondary">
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
