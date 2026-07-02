import { Heart, Loader2 } from "lucide-react";
import { useProfileInterests } from "@/hooks/useProfileInterests";
import { CATEGORIES } from "@/constants/activityCategories";

export default function ProfileInterests() {
  const { parsedInterests, toggleInterest, saving } = useProfileInterests();

  return (
    <div className="bg-white rounded-[24px] lg:rounded-[32px] p-6 lg:p-10 shadow-soft border border-[#E5E7EB]">
      <div className="flex items-center gap-3 text-rose-500 mb-6">
        <Heart size={24} className="fill-current" />
        <h2 className="text-sm lg:text-base font-black uppercase tracking-widest text-[#111827]">
          Your Interests
        </h2>
      </div>

      <p className="text-sm text-gray-500 font-medium mb-6">
        Select the activity categories you love. We'll use this to match you
        with the best activities and prioritize them in your marketplace feed.
      </p>

      <div className="flex flex-wrap gap-3">
        {CATEGORIES.map((cat) => {
          const isSelected = parsedInterests.includes(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => toggleInterest(cat.id)}
              disabled={saving}
              className={`px-5 py-3 rounded-full border-2 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                isSelected
                  ? "bg-rose-50 border-rose-500 text-rose-600"
                  : "bg-white border-gray-100 text-gray-400 hover:border-gray-300 hover:text-gray-600"
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
        {saving && (
          <Loader2 className="animate-spin text-gray-400 mt-2 ml-2" size={18} />
        )}
      </div>
    </div>
  );
}
