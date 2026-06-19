import { useState, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export function useProfileInterests() {
  const { user, setUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const parsedInterests = useMemo(() => {
    if (typeof user?.interests === 'string') {
      try {
        const parsed = JSON.parse(user.interests);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    } else if (Array.isArray(user?.interests)) {
      return user.interests;
    }
    return [];
  }, [user?.interests]);

  const updateInterestsMutation = useMutation({
    mutationFn: async (newInterests: string[]) => {
      setSaving(true);
      const res = await api.patch('/users/me', { interests: newInterests });
      return res.data.user;
    },
    onSuccess: (updatedUser) => {
      if (user) {
        setUser({ ...user, interests: updatedUser.interests });
      }
    },
    onSettled: () => {
      setSaving(false);
    },
  });

  const toggleInterest = (category: string) => {
    if (!user) return;
    
    let newInterests;
    if (parsedInterests.includes(category)) {
      newInterests = parsedInterests.filter((c: string) => c !== category);
    } else {
      newInterests = [...parsedInterests, category];
    }
    
    updateInterestsMutation.mutate(newInterests);
  };

  return {
    parsedInterests,
    toggleInterest,
    saving,
  };
}
