import { Award, Zap, Shield, Flame, Star, Crown } from "lucide-react";

interface BadgeIconProps {
  type: string;
  className?: string;
  size?: number;
}

export default function BadgeIcon({
  type,
  className = "",
  size = 24,
}: BadgeIconProps) {
  switch (type) {
    case "LEVEL_10":
      return <Star size={size} className={`text-yellow-500 ${className}`} />;
    case "LEVEL_50":
      return <Crown size={size} className={`text-purple-500 ${className}`} />;
    case "STREAK_3":
      return <Flame size={size} className={`text-orange-500 ${className}`} />;
    case "SUPER_HOST":
      return <Award size={size} className={`text-[#064E3B] ${className}`} />;
    case "EARLY_BIRD":
      return <Zap size={size} className={`text-blue-500 ${className}`} />;
    case "VERIFIED_ELITE":
      return <Shield size={size} className={`text-[#064E3B] ${className}`} />;
    default:
      return <Award size={size} className={`text-gray-400 ${className}`} />;
  }
}
