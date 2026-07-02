import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MessagesInboxHeaderProps {
  isSidebar: boolean;
  filter: "ALL" | "DATING" | "ACTIVITY" | "DM";
  setFilter: (filter: "ALL" | "DATING" | "ACTIVITY" | "DM") => void;
}

export const MessagesInboxHeader = ({
  isSidebar,
  filter,
  setFilter,
}: MessagesInboxHeaderProps) => {
  return (
    <>
      <header className="px-12 py-8 bg-white border-b border-gray-200 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
            Messages
          </h1>
          <p className="text-[#2D5A4C] font-medium text-sm tracking-wide opacity-80">
            Coordination boards and conversations for your active intents
          </p>
        </div>
      </header>

      <div
        className={cn(
          "mx-auto w-full border-b border-gray-200 bg-white px-12 py-3 flex items-center gap-2 overflow-x-auto",
          isSidebar && "px-4 py-2",
        )}
      >
        {[
          { id: "ALL", label: "All Messages" },
          { id: "DATING", label: "Dating Matches 💕" },
          { id: "ACTIVITY", label: "Activities 🎯" },
          { id: "DM", label: "Direct Messages 💬" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider shrink-0",
              filter === tab.id
                ? "bg-[#2D5A4C] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </>
  );
};
