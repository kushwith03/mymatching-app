import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronDown, Check } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  datePreset?: string;
  onDateChange: (datePreset: string) => void;
}

export default function MarketplaceDateDropdown({ datePreset, onDateChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState({});

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !target.closest("#date-dropdown-portal")
      )
        setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({ top: rect.bottom + 8, left: rect.left });
    }
  }, [isOpen]);

  const currentDateLabel =
    !datePreset || datePreset === "all"
      ? "Any Date"
      : datePreset === "today"
        ? "Today"
        : datePreset === "tomorrow"
          ? "Tomorrow"
          : datePreset === "weekend"
            ? "Weekend"
            : new Date(datePreset).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "px-5 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
          isOpen || (datePreset && datePreset !== "all") ? "text-primary" : "text-gray-700"
        )}
      >
        {currentDateLabel}
        <ChevronDown size={14} className={cn("transition-transform ml-0.5", isOpen && "rotate-180")} />
      </button>
      {isOpen &&
        createPortal(
          <div
            id="date-dropdown-portal"
            style={dropdownStyle}
            className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
          >
            {[
              { label: "Any Date", value: "all" },
              { label: "Today", value: "today" },
              { label: "Tomorrow", value: "tomorrow" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onDateChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                  (datePreset || "all") === option.value
                    ? "text-primary bg-primary/5 font-bold"
                    : "text-text-secondary hover:bg-gray-50"
                )}
              >
                {option.label}{" "}
                {(datePreset || "all") === option.value && (
                  <Check size={16} />
                )}
              </button>
            ))}
            
            {/* Custom Date Input */}
            <div className="px-4 py-2 border-t border-gray-100">
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Custom Date</label>
              <input 
                type="date" 
                className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-primary text-gray-700 bg-white"
                value={!["all", "today", "tomorrow", "weekend", ""].includes(datePreset || "") ? datePreset : ""}
                onChange={(e) => {
                  onDateChange(e.target.value);
                  setIsOpen(false);
                }}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
