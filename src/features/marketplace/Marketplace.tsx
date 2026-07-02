import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Map as MapIcon, List } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ActivitySummary } from "@/components/activities/ActivityCard";
import MarketplaceMap from "./components/MarketplaceMap";
import MarketplaceFilterBar from "./components/MarketplaceFilterBar";
import MarketplaceFeed from "./components/MarketplaceFeed";
import { useMarketplaceFilters } from "./hooks/useMarketplaceFilters";
import { useMarketplaceData } from "./hooks/useMarketplaceData";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MemoizedMap = React.memo(MarketplaceMap);

export default function Marketplace() {
  const navigate = useNavigate();
  const {
    queryParam,
    filters,
    setFilters,
    startDate,
    endDate,
    isDefaultView,
    handleCategoryChange,
    handleFilterToggle,
  } = useMarketplaceFilters();

  const {
    data,
    isLoading,
    error,
    refetch,
    recommendedData,
    trendingData,
  } = useMarketplaceData(filters, queryParam, startDate, endDate);

  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const [hoveredActivityId, setHoveredActivityId] = useState<string | null>(
    null,
  );
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activities: ActivitySummary[] = data?.activities || [];

  const handleCardClick = (id: string) => {
    if (window.innerWidth < 1024) {
      // On mobile, tapping a feed card goes straight to details
      navigate(`/activities/${id}`);
    } else {
      // On desktop, it highlights the card and flies to the map marker
      setActiveActivityId(id);
      const element = cardRefs.current[id];
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 100);
      }
    }
  };

  const handleMarkerClick = (id: string) => {
    setActiveActivityId(id);
    // Do NOT switch to list view on mobile! The user wants to see the map popup to join.
    const element = cardRefs.current[id];
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  };

  return (
    <div className="h-full w-full bg-canvas flex flex-col overflow-hidden relative">
      {/* Mobile View Toggle: Floating Action Button */}
      <div className="lg:hidden fixed bottom-20 right-6 z-[110] animate-in slide-in-from-bottom-4 duration-500">
        <button
          onClick={() => setMobileView(mobileView === "list" ? "map" : "list")}
          className="bg-primary text-surface px-6 py-3.5 rounded-full font-black text-xs uppercase tracking-widest shadow-elevation-3 flex items-center gap-3 active:scale-95 transition-all border border-surface/20"
        >
          {mobileView === "list" ? (
            <>
              <MapIcon size={18} />
              Show Map
            </>
          ) : (
            <>
              <List size={18} />
              Show List
            </>
          )}
        </button>
      </div>

      {/* Sticky Horizontal Filter Bar */}
      <MarketplaceFilterBar
        filters={filters as any}
        onFilterToggle={handleFilterToggle as any}
        onCategoryChange={handleCategoryChange}
        onSubCategoryChange={(subCategory) =>
          setFilters((prev) => ({ ...prev, subCategory }))
        }
        onSortChange={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
        onDistanceChange={(distance) =>
          setFilters((prev) => ({ ...prev, distance }))
        }
        onDateChange={(datePreset) =>
          setFilters((prev) => ({ ...prev, datePreset: datePreset as any }))
        }
      />

      {/* Page Split-View */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Column: Activity Feed (Stacked on Mobile) */}
        <div
          className={cn(
            "h-full flex flex-col border-r border-surface-dim bg-canvas transition-all duration-500",
            "lg:w-[45%] lg:max-w-[600px] xl:w-[40%] xl:max-w-[500px]",
            mobileView === "list" ? "w-full flex" : "hidden lg:flex",
          )}
        >
          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 custom-scrollbar bg-canvas/50">
            <MarketplaceFeed
              isLoading={isLoading}
              error={error as Error | null}
              activities={activities}
              queryParam={queryParam}
              activeActivityId={activeActivityId}
              hoveredActivityId={hoveredActivityId}
              onHoverActivity={setHoveredActivityId}
              onCardClick={handleCardClick}
              cardRefs={cardRefs}
              onRefetch={() => refetch()}
              onClearSearch={() => {
                const url = new URL(window.location.href);
                url.searchParams.delete("q");
                window.history.pushState({}, "", url);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
              currentLat={filters.lat}
              currentLng={filters.lng}
              currentRadius={filters.distance / 1000}
              recommendedActivities={
                isDefaultView ? recommendedData?.activities || [] : []
              }
              trendingActivities={
                isDefaultView ? trendingData?.activities || [] : []
              }
            />
          </div>
        </div>

        {/* Right Column: Map Context */}
        <div
          className={cn(
            "flex-1 relative transition-all duration-500 bg-surface/50",
            mobileView === "map" ? "flex" : "hidden lg:flex",
          )}
        >
          {activities.length > 0 || (isDefaultView && recommendedData) ? (
            <MemoizedMap
              activities={activities}
              activeActivityId={activeActivityId}
              hoveredActivityId={hoveredActivityId}
              onMarkerClick={handleMarkerClick}
              userLocation={
                filters.lat && filters.lng
                  ? { lat: filters.lat, lng: filters.lng }
                  : undefined
              }
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-canvas/30 backdrop-blur-sm">
              <p className="text-sm font-bold text-text-secondary uppercase tracking-widest px-8 py-4 bg-surface rounded-2xl shadow-elevation-1">
                Map Unavailable
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
