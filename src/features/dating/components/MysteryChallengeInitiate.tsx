import React, { useState } from "react";
import { ChallengeCategory } from "@/features/dating/api/datingApi";
import {
  Coffee,
  Utensils,
  Film,
  Compass,
  BookOpen,
  Gamepad2,
  Landmark,
  Laptop,
  Sparkles,
  ShieldCheck,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

export const CATEGORIES: {
  id: ChallengeCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  desc: string;
}[] = [
  { id: "COFFEE", label: "Coffee", icon: Coffee, desc: "Casual artisan brew meetup" },
  { id: "LUNCH", label: "Lunch", icon: Utensils, desc: "Midday culinary mystery" },
  { id: "DINNER", label: "Dinner", icon: Utensils, desc: "Evening dining experience" },
  { id: "MOVIE", label: "Movie", icon: Film, desc: "Secret cinema screening" },
  { id: "WALK", label: "Walk", icon: Compass, desc: "Scenic park stroll" },
  { id: "STUDY", label: "Study", icon: BookOpen, desc: "Productive library session" },
  { id: "GAMING", label: "Gaming", icon: Gamepad2, desc: "Arcade or board game cafe" },
  { id: "MUSEUM", label: "Museum", icon: Landmark, desc: "Cultural exhibit exploration" },
  { id: "CAFE_WORK", label: "Cafe Work", icon: Laptop, desc: "Co-working coffee date" },
  { id: "RANDOM", label: "Random", icon: Sparkles, desc: "Surprise Trust Engine pick" },
];

interface MysteryChallengeInitiateProps {
  onInitiate: (category: ChallengeCategory, minRs: number, maxDistance: number) => void;
  isPending: boolean;
}

export const MysteryChallengeInitiate: React.FC<MysteryChallengeInitiateProps> = ({
  onInitiate,
  isPending,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory>("RANDOM");
  const [showFilters, setShowFilters] = useState(false);
  const [minRs, setMinRs] = useState(4.0);
  const [maxDistance, setMaxDistance] = useState(15);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-text-primary">
          Select Activity Category
        </h3>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-xs font-semibold bg-surface hover:bg-canvas text-[#064E3B] px-3 py-1.5 rounded-lg border border-surface-dim shadow-sm transition"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {showFilters ? "Hide Filters" : "Adjust Filters"}
        </button>
      </div>

      {showFilters && (
        <div className="bg-surface border border-surface-dim shadow-sm hover:shadow-md transition-shadow rounded-xl p-5 space-y-4 animate-fadeIn">
          <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Matching Constraints
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between text-xs font-medium text-text-primary mb-1.5">
                <span>Minimum Reliability Score</span>
                <span className="text-[#064E3B] font-bold">Score {Number(minRs).toFixed(1)}+</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={minRs}
                onChange={(e) => setMinRs(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-canvas rounded-lg h-2 cursor-pointer"
              />
              <p className="text-[11px] text-text-secondary mt-1">
                Only match with vetted users exceeding this safety threshold.
              </p>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-text-primary mb-1.5">
                <span>Maximum Distance</span>
                <span className="text-[#064E3B] font-bold">
                  {maxDistance} km
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                step="5"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-canvas rounded-lg h-2 cursor-pointer"
              />
              <p className="text-[11px] text-text-secondary mt-1">
                Search radius for secret meetup venue selection.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all group ${
                isSelected
                  ? "bg-[#064E3B] border-[#064E3B] shadow-lg shadow-[#064E3B]/20 scale-[1.02]"
                  : "bg-gradient-to-b from-surface to-emerald-50/30 border-emerald-100/50 hover:border-[#064E3B]/40 hover:shadow-sm hover:from-surface hover:to-emerald-50/60"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-2.5 transition-transform group-hover:scale-110 ${
                  isSelected
                    ? "bg-emerald-400 text-emerald-950 font-black shadow-inner"
                    : "bg-[#064E3B]/10 text-[#064E3B]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-sm font-bold ${isSelected ? "text-white" : "text-text-primary"}`}
              >
                {cat.label}
              </span>
              <span className="text-[10px] text-text-secondary mt-1 line-clamp-1">
                {cat.desc}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-surface border border-surface-dim shadow-sm rounded-2xl p-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#064E3B] border border-[#064E3B]/20 text-emerald-100 text-xs px-3 py-1.5 rounded-full">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Selected Category:{" "}
          <span className="font-bold text-white">{selectedCategory}</span>
        </div>
        <p className="text-text-secondary text-sm max-w-md mx-auto">
          Our Trust Engine will pair you with the most compatible partner
          opting into Mystery Challenges. Both users must accept before the
          venue unlocks.
        </p>
        <button
          onClick={() => onInitiate(selectedCategory, minRs, maxDistance)}
          disabled={isPending}
          className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-[#064E3B] hover:from-emerald-500 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/60 transition flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Pairing via Trust Engine...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Find Mystery Partner
            </>
          )}
        </button>
      </div>
    </div>
  );
};
