import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useDateRangeFilter } from "@/hooks/useDateRangeFilter";

export function useMarketplaceFilters() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";

  const [filters, setFilters] = useState({
    category: "",
    subCategory: "",
    sortBy: "",
    distance: 20000000,
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
    isUrgent: undefined as boolean | undefined,
    startingSoon: undefined as boolean | undefined,
    beginnerFriendly: undefined as boolean | undefined,
    verifiedHost: undefined as boolean | undefined,
    highTrust: undefined as boolean | undefined,
    newActivities: undefined as boolean | undefined,
    datePreset: "all" as "today" | "tomorrow" | "weekend" | "all",
  });

  // Handle geolocation
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFilters((prev) => ({
          ...prev,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }));
      });
    }
  }, []);

  const { startDate, endDate } = useDateRangeFilter(filters.datePreset);

  const isDefaultView =
    !queryParam &&
    !filters.category &&
    !filters.subCategory &&
    filters.datePreset === "all" &&
    !filters.isUrgent &&
    !filters.startingSoon &&
    !filters.beginnerFriendly &&
    !filters.verifiedHost &&
    !filters.highTrust &&
    !filters.newActivities &&
    (!filters.sortBy || filters.sortBy === "affinity");

  const handleCategoryChange = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      category: category === "All" ? "" : category.toUpperCase(),
    }));
  };

  const handleFilterToggle = (filterKey: keyof typeof filters) => {
    setFilters((prev) => ({
      ...prev,
      [filterKey]: prev[filterKey] ? undefined : true,
    }));
  };

  return {
    queryParam,
    filters,
    setFilters,
    startDate,
    endDate,
    isDefaultView,
    handleCategoryChange,
    handleFilterToggle,
  };
}
