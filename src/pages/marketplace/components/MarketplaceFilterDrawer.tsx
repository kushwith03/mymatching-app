import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { X, Check } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MarketplaceFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filters: any;
  onFilterToggle: (key: string) => void;
  onDistanceChange: (distance: number) => void;
  onSortChange: (sortBy: string) => void;
  RADIUS_OPTIONS: { label: string; value: number }[];
}

export default function MarketplaceFilterDrawer({
  isOpen,
  onClose,
  filters,
  onFilterToggle,
  onDistanceChange,
  onSortChange,
  RADIUS_OPTIONS,
}: MarketplaceFilterDrawerProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-black tracking-tight text-gray-900">
            Filters
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Distance Options */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
              Distance
            </h3>
            <div className="flex flex-wrap gap-2">
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onDistanceChange(opt.value)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-bold border transition-colors",
                    filters.distance === opt.value
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-gray-600 border-gray-200 hover:border-gray-300",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sorting Options */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
              Sorting
            </h3>
            <div className="flex flex-col gap-2">
              {[
                {
                  label: "Newest",
                  action: () => {
                    onSortChange("newest");
                    if (filters.startingSoon) onFilterToggle("startingSoon");
                  },
                },
                {
                  label: "Popular",
                  action: () => {
                    onSortChange("popular");
                    if (filters.startingSoon) onFilterToggle("startingSoon");
                  },
                },
                {
                  label: "Starting Soon",
                  action: () => {
                    if (!filters.startingSoon) onFilterToggle("startingSoon");
                    onSortChange("");
                  },
                },
              ].map((opt) => {
                const isActive =
                  opt.label === "Starting Soon"
                    ? filters.startingSoon
                    : filters.sortBy === opt.label.toLowerCase();
                return (
                  <button
                    key={opt.label}
                    onClick={opt.action}
                    className={cn(
                      "px-4 py-3 rounded-xl text-sm font-bold border transition-colors flex items-center justify-between",
                      isActive
                        ? "bg-primary/5 text-primary border-primary/30"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50",
                    )}
                  >
                    {opt.label}
                    {isActive && <Check size={18} className="text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
              Experience
            </h3>
            <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
              <span className="text-sm font-bold text-gray-700">
                Beginner Friendly
              </span>
              <div
                className={cn(
                  "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                  filters.beginnerFriendly
                    ? "bg-reliability-green"
                    : "bg-gray-200",
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded-full bg-white transition-transform",
                    filters.beginnerFriendly
                      ? "translate-x-4"
                      : "translate-x-0",
                  )}
                />
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={!!filters.beginnerFriendly}
                onChange={() => onFilterToggle("beginnerFriendly")}
              />
            </label>
          </div>

          {/* Host Quality */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
              Host Quality
            </h3>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                <span className="text-sm font-bold text-gray-700">
                  Verified Host
                </span>
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    filters.verifiedHost ? "bg-trust-blue" : "bg-gray-200",
                  )}
                >
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      filters.verifiedHost ? "translate-x-4" : "translate-x-0",
                    )}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={!!filters.verifiedHost}
                  onChange={() => onFilterToggle("verifiedHost")}
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                <span className="text-sm font-bold text-gray-700">
                  High Trust Level
                </span>
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors flex items-center px-1",
                    filters.highTrust ? "bg-trust-green" : "bg-gray-200",
                  )}
                >
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform",
                      filters.highTrust ? "translate-x-4" : "translate-x-0",
                    )}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={!!filters.highTrust}
                  onChange={() => onFilterToggle("highTrust")}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-sm hover:opacity-90 transition-opacity shadow-elevation-2"
          >
            Show Results
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
