import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useNavigate, Link } from "react-router-dom";
import { Users, ExternalLink } from "lucide-react";
import ActivityImage from "@/components/activities/ActivityImage";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ActivityMarkerProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activity: any;
  isActive: boolean;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
  markerRef: (ref: L.Marker | null) => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  INDOOR: "🏠",
  OUTDOOR: "🌳",
  TRAVEL: "✈️",
  BADMINTON: "🏸",
  CRICKET: "🏏",
  RUNNING: "🏃",
  TREKKING: "🥾",
  STUDY: "📚",
  MEETUP: "🤝",
  BASKETBALL: "🏀",
  FOOTBALL: "⚽",
  TENNIS: "🎾",
  VOLLEYBALL: "🏐",
  TABLE_TENNIS: "🏓",
  CYCLING: "🚴",
  SWIMMING: "🏊",
  YOGA: "🧘",
  GYM: "💪",
  GAMING: "🎮",
  BOARD_GAMES: "🎲",
  MUSIC: "🎵",
  MOVIES: "🎬",
  PARTY: "🍻",
  LIFESTYLE: "🛋️",
  SOCIAL: "💬",
  ENTERTAINMENT: "🎭",
  SPORTS: "🏆",
  OTHER: "📍",
};

const getCategoryIcon = (
  title: string,
  category: string,
  subCategory?: string,
) => {
  const sub = subCategory?.toUpperCase().replace(/\s+/g, "_") || "";
  if (CATEGORY_ICONS[sub]) return CATEGORY_ICONS[sub];

  const t = title.toLowerCase();
  if (t.includes("badminton")) return CATEGORY_ICONS.BADMINTON;
  if (t.includes("cricket")) return CATEGORY_ICONS.CRICKET;
  if (t.includes("football") || t.includes("soccer"))
    return CATEGORY_ICONS.FOOTBALL;
  if (t.includes("basketball") || t.includes("hoops"))
    return CATEGORY_ICONS.BASKETBALL;
  if (t.includes("tennis")) return CATEGORY_ICONS.TENNIS;
  if (t.includes("volleyball")) return CATEGORY_ICONS.VOLLEYBALL;
  if (t.includes("ping pong") || t.includes("table tennis"))
    return CATEGORY_ICONS.TABLE_TENNIS;
  if (t.includes("run") || t.includes("jog")) return CATEGORY_ICONS.RUNNING;
  if (t.includes("cycle") || t.includes("bike")) return CATEGORY_ICONS.CYCLING;
  if (t.includes("swim")) return CATEGORY_ICONS.SWIMMING;
  if (t.includes("yoga") || t.includes("meditat")) return CATEGORY_ICONS.YOGA;
  if (t.includes("gym") || t.includes("workout") || t.includes("lift"))
    return CATEGORY_ICONS.GYM;
  if (t.includes("trek") || t.includes("hike")) return CATEGORY_ICONS.TREKKING;
  if (t.includes("study") || t.includes("work") || t.includes("code"))
    return CATEGORY_ICONS.STUDY;
  if (t.includes("game") || t.includes("play")) return CATEGORY_ICONS.GAMING;
  if (t.includes("meetup") || t.includes("talk") || t.includes("hang"))
    return CATEGORY_ICONS.MEETUP;

  return CATEGORY_ICONS[category.toUpperCase()] || "📍";
};

import { parsePoint } from "@/lib/utils";

export default function ActivityMarker({
  activity,
  isActive,
  onHover,
  onClick,
  markerRef,
}: ActivityMarkerProps) {
  const navigate = useNavigate();
  const position = parsePoint(activity.location_blurred);
  if (!position) return null;

  const categoryIcon = getCategoryIcon(
    activity.title,
    activity.category,
    activity.sub_category,
  );
  const spotsLeft = activity.max_participants - activity.approved_count;
  const isNew = activity.approved_count === 0;

  const customIcon = L.divIcon({
    className: "custom-marker",
    html: `
      <div class="relative group cursor-pointer transition-all duration-300">
        <div class="flex items-center justify-center w-10 h-10 bg-white rounded-2xl shadow-xl border-2 ${isActive ? "border-[#064E3B] scale-110" : "border-gray-100 hover:border-[#064E3B]/40 hover:scale-105"} transition-all duration-300 overflow-hidden">
          <div class="absolute inset-0 ${isActive ? "bg-[#064E3B]/5" : "bg-transparent group-hover:bg-[#064E3B]/5"} transition-colors"></div>
          <span class="text-xl relative z-10">${categoryIcon}</span>
        </div>
        ${
          spotsLeft <= 3 && spotsLeft > 0
            ? `
          <div class="absolute -top-2 -right-2 bg-orange-600 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce shadow-md">
            ${spotsLeft}
          </div>
        `
            : ""
        }
        ${
          isNew
            ? `
           <div class="absolute -top-1 -left-1 bg-[#064E3B] w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm"></div>
        `
            : ""
        }
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });

  return (
    <Marker
      position={position}
      icon={customIcon}
      ref={markerRef}
      eventHandlers={{
        mouseover: () => onHover(activity.id),
        mouseout: () => onHover(null),
        click: () => onClick(activity.id),
      }}
    >
      <Popup className="activity-discovery-popup" minWidth={320}>
        <div className="overflow-hidden rounded-2xl bg-white">
          <div className="relative h-36 w-full">
            <ActivityImage
              title={activity.title}
              category={activity.category}
              subCategory={activity.sub_category}
              className="h-full w-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              {isNew && (
                <span className="px-2.5 py-1 bg-[#064E3B] text-[9px] font-bold text-white uppercase tracking-widest rounded-lg shadow-lg">
                  New Activity
                </span>
              )}
            </div>
            <div className="absolute bottom-4 right-4 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[10px] font-bold text-gray-900 uppercase tracking-widest border border-white/50 shadow-sm">
              {activity.venue_locality || "Nearby"}
            </div>
          </div>

          <div className="p-5 space-y-5">
            <div className="space-y-1.5">
              <h4 className="font-bold text-gray-900 leading-snug text-base line-clamp-2 tracking-tight uppercase">
                {activity.title}
              </h4>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-black text-[#064E3B] border border-gray-200 uppercase">
                    {activity.host_display_name?.slice(0, 1) || "H"}
                  </div>
                  <p className="text-xs font-bold text-gray-700 uppercase tracking-tight">
                    {activity.host_display_name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-50 rounded-md border border-gray-100">
                  <span className="text-[10px] font-black text-[#064E3B]">
                    ⭐ {activity.host_reliability_score || "5.0"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-t border-gray-50">
              <div className="flex items-center gap-2 text-gray-900 font-bold text-xs">
                <Users size={14} className="text-gray-400" />
                <span>{activity.approved_count} joined</span>
              </div>
              <div
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                  spotsLeft <= 3 && spotsLeft > 0
                    ? "bg-orange-50 text-orange-600"
                    : "bg-gray-50 text-gray-500",
                )}
              >
                {spotsLeft === 0 ? "FULL" : `${spotsLeft} spots left`}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to={`/activities/${activity.id}`}
                className="bg-gray-50 text-gray-700 py-2.5 rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-100 transition-all border border-gray-200"
              >
                View Details
              </Link>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/activities/${activity.id}`);
                }}
                className="bg-[#064E3B] text-white py-2.5 rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-[#064E3B]/10"
              >
                Join Now <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
