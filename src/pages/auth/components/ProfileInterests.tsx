import { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const CATEGORIES = [
  'SPORTS', 'SOCIAL', 'PARTY', 'ENTERTAINMENT', 'OUTDOOR', 'WELLNESS'
];

export default function ProfileInterests() {
  const { user, setUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  let parsedInterests: string[] = [];
  if (typeof user?.interests === 'string') {
    try {
      parsedInterests = JSON.parse(user.interests);
      if (!Array.isArray(parsedInterests)) parsedInterests = [];
    } catch {
      parsedInterests = [];
    }
  } else if (Array.isArray(user?.interests)) {
    parsedInterests = user.interests;
  }

  const toggleInterest = async (category: string) => {
    if (!user) return;
    
    setSaving(true);
    let newInterests;
    
    if (parsedInterests.includes(category)) {
      newInterests = parsedInterests.filter((c: string) => c !== category);
    } else {
      newInterests = [...parsedInterests, category];
    }
    
    try {
      const res = await api.patch('/users/me', { interests: newInterests });
      setUser({ ...user, interests: res.data.user.interests });
    } catch (error) {
      console.error('Failed to update interests', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[24px] lg:rounded-[32px] p-6 lg:p-10 shadow-soft border border-[#E5E7EB]">
      <div className="flex items-center gap-3 text-rose-500 mb-6">
        <Heart size={24} className="fill-current" />
        <h2 className="text-sm lg:text-base font-black uppercase tracking-widest text-[#111827]">Your Interests</h2>
      </div>
      
      <p className="text-sm text-gray-500 font-medium mb-6">
        Select the activity categories you love. We'll use this to match you with the best activities and prioritize them in your marketplace feed.
      </p>

      <div className="flex flex-wrap gap-3">
        {CATEGORIES.map(cat => {
          const isSelected = parsedInterests.includes(cat);
          return (
            <button
              key={cat}
              onClick={() => toggleInterest(cat)}
              disabled={saving}
              className={`px-5 py-3 rounded-full border-2 text-xs font-bold uppercase tracking-wider transition-all ${
                isSelected
                  ? 'bg-rose-50 border-rose-500 text-rose-600'
                  : 'bg-white border-gray-100 text-gray-400 hover:border-gray-300 hover:text-gray-600'
              }`}
            >
              {cat}
            </button>
          );
        })}
        {saving && <Loader2 className="animate-spin text-gray-400 mt-2 ml-2" size={18} />}
      </div>
    </div>
  );
}
