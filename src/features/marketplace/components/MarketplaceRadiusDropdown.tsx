import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MapPin, ChevronDown, Check } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RADIUS_OPTIONS = [
  { label: "Nearby", value: 5000 },
  { label: "5 km", value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
  { label: "Everywhere", value: 20000000 },
];

interface Props {
  distance: number;
  onDistanceChange: (distance: number) => void;
}

export default function MarketplaceRadiusDropdown({ distance, onDistanceChange }: Props) {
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
        !target.closest("#radius-dropdown-portal")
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

  const currentRadiusLabel =
    RADIUS_OPTIONS.find((opt) => opt.value === distance)?.label ||
    "Everywhere";

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "px-5 py-2.5 text-sm font-medium rounded-l-full hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
          isOpen || distance < 20000000 ? "text-primary" : "text-gray-700"
        )}
      >
        <MapPin
          size={16}
          className={isOpen || distance < 20000000 ? "text-primary" : "text-gray-400"}
        />
        {currentRadiusLabel}
        <ChevronDown size={14} className={cn("transition-transform ml-0.5", isOpen && "rotate-180")} />
      </button>
      {isOpen &&
        createPortal(
          <div
            id="radius-dropdown-portal"
            style={dropdownStyle}
            className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
          >
            {RADIUS_OPTIONS.map((option) => (
              <button
                key={option.label}
                onClick={() => {
                  onDistanceChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                  distance === option.value
                    ? "text-primary bg-primary/5 font-bold"
                    : "text-text-secondary hover:bg-gray-50"
                )}
              >
                {option.label}{" "}
                {distance === option.value && <Check size={16} />}
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
