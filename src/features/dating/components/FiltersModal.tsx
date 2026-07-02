import React, { useState } from "react";
import { X, Sliders, ShieldCheck, Check } from "lucide-react";
import { DatingProfile, updateDatingProfile } from "@/features/dating/api/datingApi";

interface FiltersModalProps {
  profile: DatingProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: DatingProfile) => void;
}

const GENDERS: ("MALE" | "FEMALE" | "NON_BINARY" | "OTHER")[] = [
  "MALE",
  "FEMALE",
  "NON_BINARY",
  "OTHER",
];

export const FiltersModal: React.FC<FiltersModalProps> = ({
  profile,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [bio, setBio] = useState(profile.bio || "");
  const [minAge, setMinAge] = useState(profile.min_age_preference || 18);
  const [maxAge, setMaxAge] = useState(profile.max_age_preference || 50);
  const [maxDistance, setMaxDistance] = useState(profile.max_distance_km || 25);
  const [minRs, setMinRs] = useState(profile.min_required_rs ?? 4.0);
  const [interestedIn, setInterestedIn] = useState<
    ("MALE" | "FEMALE" | "NON_BINARY" | "OTHER")[]
  >(profile.interested_in || ["MALE", "FEMALE"]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleGender = (g: "MALE" | "FEMALE" | "NON_BINARY" | "OTHER") => {
    if (interestedIn.includes(g)) {
      if (interestedIn.length > 1) {
        setInterestedIn(interestedIn.filter((item) => item !== g));
      }
    } else {
      setInterestedIn([...interestedIn, g]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updateDatingProfile({
        bio,
        min_age_preference: minAge,
        max_age_preference: maxAge,
        max_distance_km: maxDistance,
        min_required_rs: minRs,
        interested_in: interestedIn,
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "Failed to update preferences",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-surface rounded-3xl shadow-elevation-3 border border-surface-dim flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-surface-dim flex items-center justify-between">
          <h2 className="text-lg font-black text-text-primary flex items-center gap-2">
            <Sliders
              size={18}
              className="text-[#064E3B] "
            />
            <span>Connection Preferences & Filters</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-canvas shadow-sm :bg-canvas text-text-secondary"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSave}
          className="p-6 overflow-y-auto space-y-6 flex-1"
        >
          {error && (
            <div className="p-3 bg-red-50  border border-red-200  text-red-600  text-xs rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-primary uppercase">
              My Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Tell others about your activities and dating expectations..."
              className="w-full p-3 text-sm rounded-xl border border-surface-dim bg-canvas focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
            />
          </div>

          {/* Interested In */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-text-primary uppercase">
              Interested In
            </label>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => {
                const selected = interestedIn.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGender(g)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      selected
                        ? "bg-[#064E3B] text-white shadow-md"
                        : "bg-canvas shadow-sm  text-text-secondary  hover:bg-surface border border-surface-dim"
                    }`}
                  >
                    {selected && <Check size={13} />}
                    <span>{g}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-primary uppercase">
                Min Age ({minAge})
              </label>
              <input
                type="number"
                min={18}
                max={maxAge}
                value={minAge}
                onChange={(e) => setMinAge(parseInt(e.target.value, 10) || 18)}
                className="w-full p-2.5 text-sm rounded-xl border border-surface-dim bg-canvas font-semibold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-primary uppercase">
                Max Age ({maxAge})
              </label>
              <input
                type="number"
                min={minAge}
                max={99}
                value={maxAge}
                onChange={(e) => setMaxAge(parseInt(e.target.value, 10) || 99)}
                className="w-full p-2.5 text-sm rounded-xl border border-surface-dim bg-canvas font-semibold"
              />
            </div>
          </div>

          {/* Max Distance */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold uppercase text-text-primary">
              <span>Max Distance Radius</span>
              <span className="text-[#064E3B]  font-black">
                {maxDistance} km
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={maxDistance}
              onChange={(e) => setMaxDistance(parseInt(e.target.value, 10))}
              className="w-full accent-[#064E3B]"
            />
          </div>

          {/* Min Required RS */}
          <div className="space-y-1.5 p-4 rounded-2xl bg-emerald-50  border border-emerald-500/20">
            <div className="flex justify-between items-center text-xs font-bold uppercase text-[#064E3B] ">
              <span className="flex items-center gap-1">
                <ShieldCheck size={14} /> Min Required Reliability Score
              </span>
              <span className="font-black">Score {Number(minRs).toFixed(1)}+</span>
            </div>
            <p className="text-[11px] text-text-secondary  my-1">
              Only match with members who maintain at least this reliability
              score.
            </p>
            <input
              type="range"
              min={0.0}
              max={5.0}
              step={0.1}
              value={minRs}
              onChange={(e) => setMinRs(parseFloat(e.target.value))}
              className="w-full accent-[#064E3B]"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 rounded-xl font-bold text-sm bg-canvas shadow-sm  text-text-secondary hover:bg-surface border border-surface-dim"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-2/3 py-3 rounded-xl font-bold text-sm bg-[#064E3B] text-white hover:bg-emerald-900 shadow-lg shadow-emerald-900/20 transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
