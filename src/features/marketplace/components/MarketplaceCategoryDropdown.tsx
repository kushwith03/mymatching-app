import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronDown, Check } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORIES = [
  "All",
  "Sports",
  "Social",
  "Party",
  "Entertainment",
  "Travel",
  "Lifestyle",
];

interface Props {
  category: string;
  onCategoryChange: (category: string) => void;
  onSubCategoryChange: (subCategory: string) => void;
}

export default function MarketplaceCategoryDropdown({ category, onCategoryChange, onSubCategoryChange }: Props) {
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
        !target.closest("#category-dropdown-portal")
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

  const currentCategoryLabel = category
    ? category.charAt(0) + category.slice(1).toLowerCase()
    : "All Categories";

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "px-5 py-2.5 text-sm font-medium rounded-r-full hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap",
          isOpen || category ? "text-primary" : "text-gray-700"
        )}
      >
        {currentCategoryLabel}
        <ChevronDown size={14} className={cn("transition-transform ml-0.5", isOpen && "rotate-180")} />
      </button>
      {isOpen &&
        createPortal(
          <div
            id="category-dropdown-portal"
            style={dropdownStyle}
            className="fixed w-48 bg-white border border-gray-200 rounded-2xl shadow-2xl py-2 z-[9999] overflow-hidden"
          >
            {CATEGORIES.map((cat) => {
              const isActive =
                (cat === "All" && !category) ||
                category === cat.toUpperCase();
              return (
                <button
                  key={cat}
                  onClick={() => {
                    onCategoryChange(cat);
                    onSubCategoryChange("");
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between",
                    isActive
                      ? "text-primary bg-primary/5 font-bold"
                      : "text-text-secondary hover:bg-gray-50",
                  )}
                >
                  {cat} {isActive && <Check size={16} />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
