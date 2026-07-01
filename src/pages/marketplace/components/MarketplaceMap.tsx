import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import MapZoomControls from "./MapZoomControls";
import MapEmptyOverlay from "./MapEmptyOverlay";
import MapErrorOverlay from "./MapErrorOverlay";
import ActivityMarker from "./ActivityMarker";
import MapSkeleton from "@/components/ui/MapSkeleton";
import ServerWakeupMessage from "@/components/ui/ServerWakeupMessage";

interface MarketplaceMapProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activities: any[];
  isLoading?: boolean;
  error?: Error | null;
  userLocation?: { lat: number; lng: number };
  activeActivityId?: string | null;
  hoveredActivityId?: string | null;
  onActivityHover?: (id: string | null) => void;
  onMarkerClick?: (id: string) => void;
}

import { parsePoint } from "@/lib/utils";

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(map.getContainer());
    return () => resizeObserver.disconnect();
  }, [map]);
  return null;
}

function MapController({
  activities,
  activeActivityId,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  activities: any[];
  activeActivityId?: string | null;
}) {
  const map = useMap();
  const initialFitDone = useRef(false);

  useEffect(() => {
    if (activities.length > 0 && !initialFitDone.current) {
      const bounds = L.latLngBounds(
        activities
          .map((a) => {
            const point = parsePoint(a.location_blurred || a.location_point);
            return point ? L.latLng(point[0], point[1]) : null;
          })
          .filter((p) => p !== null) as L.LatLng[],
      );
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
        initialFitDone.current = true;
      }
    }
  }, [activities, map]);

  useEffect(() => {
    if (activeActivityId) {
      const active = activities.find((a) => a.id === activeActivityId);
      if (active) {
        const point = parsePoint(
          active.location_blurred || active.location_point,
        );
        if (point) {
          const targetZoom = 18;
          // Project the gps coordinate to pixels at the target zoom
          const pointPix = map.project([point[0], point[1]], targetZoom);

          // Shift the center UP by 180 pixels. This makes the marker appear 180 pixels LOWER
          // on the screen, giving the tall popup card plenty of room at the top!
          // We adjust the offset based on screen size (less offset on mobile to keep marker visible)
          const yOffset = window.innerWidth < 1024 ? 100 : 180;
          pointPix.y -= yOffset;

          // Convert the shifted pixel coordinate back to GPS coordinates
          const offsetCenter = map.unproject(pointPix, targetZoom);

          map.flyTo(offsetCenter, targetZoom, {
            duration: 0.6,
            easeLinearity: 0.25,
          });
        }
      }
    }
  }, [activeActivityId, activities, map]);

  return null;
}

export default function MarketplaceMap({
  activities,
  isLoading,
  error,
  activeActivityId,
  hoveredActivityId,
  onActivityHover,
  onMarkerClick,
}: MarketplaceMapProps) {
  const markerRefs = useRef<Record<string, L.Marker | null>>({});
  const prevActiveRef = useRef(activeActivityId);

  useEffect(() => {
    const validIds = new Set(activities.map((a) => a.id));
    Object.keys(markerRefs.current).forEach((id) => {
      if (!validIds.has(id)) delete markerRefs.current[id];
    });
  }, [activities]);

  useEffect(() => {
    const targetId = hoveredActivityId || activeActivityId;
    if (!targetId) return;

    // Default fast popup for reverting to an already-active marker
    let delay = 100;

    // If hovering a new card, wait 400ms before opening the popup to prevent disco-light
    // flickering while the user rapidly scrolls their mouse down the list feed
    if (
      hoveredActivityId &&
      targetId === hoveredActivityId &&
      targetId !== activeActivityId
    ) {
      delay = 400;
    }

    // If the active activity just changed, we MUST wait 800ms for the flyTo animation
    // to finish panning and uncluster the marker before we can open the popup!
    if (
      activeActivityId === targetId &&
      activeActivityId !== prevActiveRef.current
    ) {
      delay = 800;
    }

    const timer = setTimeout(() => {
      markerRefs.current[targetId]?.openPopup();
      if (activeActivityId === targetId) {
        prevActiveRef.current = activeActivityId;
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [activeActivityId, hoveredActivityId]);

  return (
    <div className="h-full w-full relative bg-[#E8EAED]">
      {/* Skeleton overlay for loading states */}
      <div
        className={`absolute inset-0 z-20 transition-opacity duration-500 pointer-events-none ${
          isLoading ? "opacity-100" : "opacity-0"
        }`}
      >
        <MapSkeleton />
        {isLoading && <ServerWakeupMessage />}
      </div>

      <MapErrorOverlay isVisible={!!error} />
      <MapEmptyOverlay
        isVisible={!isLoading && !error && activities.length === 0}
      />
      <div className="h-full w-full rounded-none overflow-hidden relative z-10">
        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={13}
          scrollWheelZoom={true}
          zoomControl={false}
          style={{
            height: "100%",
            width: "100%",
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
          }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <MapResizer />
          <MapController
            activities={activities}
            activeActivityId={activeActivityId}
          />
          <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={50}
            showCoverageOnHover={false}
            spiderfyOnMaxZoom={true}
          >
            {activities
              .map((activity) => (
                <ActivityMarker
                  key={activity.id}
                  activity={activity}
                  isActive={
                    activeActivityId === activity.id ||
                    hoveredActivityId === activity.id
                  }
                  onHover={onActivityHover || (() => {})}
                  onClick={onMarkerClick || (() => {})}
                  markerRef={(ref) => {
                    markerRefs.current[activity.id] = ref;
                  }}
                />
              ))
              .filter((m) => m !== null)}
          </MarkerClusterGroup>
          <MapZoomControls />
        </MapContainer>
      </div>
    </div>
  );
}
