import React from "react";

type GenderOption = "MALE" | "FEMALE" | "NON_BINARY" | "OTHER";

interface DatingOnboardingBasicInfoProps {
  gender: GenderOption;
  setGender: (val: GenderOption) => void;
  interestedIn: GenderOption[];
  toggleInterestedIn: (val: GenderOption) => void;
  bio: string;
  setBio: (val: string) => void;
}

export const DatingOnboardingBasicInfo: React.FC<DatingOnboardingBasicInfoProps> = ({
  gender,
  setGender,
  interestedIn,
  toggleInterestedIn,
  bio,
  setBio,
}) => {
  return (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 uppercase">
          My Gender Identity
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(["MALE", "FEMALE", "NON_BINARY", "OTHER"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                gender === g
                  ? "bg-[#064E3B] text-white border-[#064E3B] shadow-md"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 uppercase">
          Interested In
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(["MALE", "FEMALE", "NON_BINARY", "OTHER"] as const).map((g) => {
            const selected = interestedIn.includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleInterestedIn(g)}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  selected
                    ? "bg-[#064E3B] text-white border-[#064E3B] shadow-md"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 uppercase">
          Short Bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="Share your favorite real-world activities (e.g. coffee chats, tennis, art walks)..."
          className="w-full p-3 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
        />
      </div>
    </>
  );
};
