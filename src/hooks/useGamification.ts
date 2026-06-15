import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface GamificationProfile {
  user_id: string;
  level: number;
  xp: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  is_elite: boolean;
}

export interface UserBadge {
  id: string;
  badge_type: string;
  name: string;
  description: string;
  earned_at: string;
}

export interface GamificationData {
  profile: GamificationProfile;
  badges: UserBadge[];
}

export function useMyGamification() {
  return useQuery<GamificationData>({
    queryKey: ['gamification', 'me'],
    queryFn: async () => {
      const { data } = await api.get('/gamification/me');
      return data;
    },
  });
}

export function useUserGamification(userId: string) {
  return useQuery<GamificationData>({
    queryKey: ['gamification', userId],
    queryFn: async () => {
      const { data } = await api.get(`/gamification/user/${userId}`);
      return data;
    },
    enabled: !!userId,
  });
}
