import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import ActivityImage from '@/components/activities/ActivityImage';
import { Users, ExternalLink, Search } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MarketplaceMapProps {
  activities: any[];
  userLocation?: { lat: number; lng: number };
  activeActivityId?: string | null;
  hoveredActivityId?: string | null;
  onActivityHover?: (id: string | null) => void;
  onMarkerClick?: (id: string) => void;
}

// Category to Emoji/Icon Mapping for Markers
const CATEGORY_ICONS: Record<string, string> = {
  INDOOR: '🏠',
  OUTDOOR: '🌳',
  TRAVEL: '✈️',
  BADMINTON: '🏸',
  CRICKET: '🏏',
  RUNNING: '🏃',
  TREKKING: '🥾',
  STUDY: '📚',
  MEETUP: '🤝',
};

const getCategoryIcon = (title: string, category: string) => {
  const t = title.toLowerCase();
  if (t.includes('badminton')) return CATEGORY_ICONS.BADMINTON;
  if (t.includes('cricket')) return CATEGORY_ICONS.CRICKET;
  if (t.includes('run') || t.includes('jog')) return CATEGORY_ICONS.RUNNING;
  if (t.includes('trek') || t.includes('hike')) return CATEGORY_ICONS.TREKKING;
  if (t.includes('study') || t.includes('work') || t.includes('code')) return CATEGORY_ICONS.STUDY;
  if (t.includes('meetup') || t.includes('talk')) return CATEGORY_ICONS.MEETUP;
  return CATEGORY_ICONS[category.toUpperCase()] || '📍';
};

// Helper component to manage map state (fitBounds, centering)
function MapController({ activities, activeActivityId }: { 
  activities: any[], 
  activeActivityId?: string | null
}) {
  const map = useMap();
  const initialFitDone = useRef(false);

  // 1. Auto-fit activities on initial load or search change
  useEffect(() => {
    if (activities.length > 0 && !initialFitDone.current) {
      const bounds = L.latLngBounds(activities.map(a => {
        const point = parsePoint(a.location_blurred || a.location_point);
        return point ? L.latLng(point[0], point[1]) : null;
      }).filter(p => p !== null) as L.LatLng[]);

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
        initialFitDone.current = true;
      }
    }
  }, [activities, map]);

  // 2. Center on active activity ONLY when it changes (Snappy flyTo)
  useEffect(() => {
    if (activeActivityId) {
      const active = activities.find(a => a.id === activeActivityId);
      if (active) {
        const point = parsePoint(active.location_blurred || active.location_point);
        if (point) {
          map.flyTo([point[0], point[1]], 16, {
            duration: 0.6,
            easeLinearity: 0.25
          });
        }
      }
    }
  }, [activeActivityId, activities, map]);

  return null;
}

const parsePoint = (point: any): [number, number] | null => {
  if (!point) return null;
  if (typeof point === 'object' && point.x && point.y) {
    return [point.y, point.x];
  }
  if (typeof point === 'string' && point.startsWith('POINT')) {
    const coords = point.match(/\((.*)\)/)?.[1].split(' ');
    if (coords && coords.length === 2) {
      return [parseFloat(coords[1]), parseFloat(coords[0])];
    }
  }
  return null;
};

// Child component to handle zoom logic
function ZoomControls() {
  const map = useMap();
  return (
    <div className="absolute bottom-10 right-6 z-[400] flex flex-col gap-2">
       <button 
         className="w-10 h-10 bg-white rounded-xl shadow-xl flex items-center justify-center text-[#064E3B] font-bold hover:bg-gray-50 border border-gray-100 transition-all active:scale-95" 
         onClick={() => map.zoomIn()}
       >
         +
       </button>
       <button 
         className="w-10 h-10 bg-white rounded-xl shadow-xl flex items-center justify-center text-[#064E3B] font-bold hover:bg-gray-50 border border-gray-100 transition-all active:scale-95" 
         onClick={() => map.zoomOut()}
       >
         -
       </button>
    </div>
  );
}

export default function MarketplaceMap({ 
  activities, 
  activeActivityId,
  hoveredActivityId,
  onActivityHover,
  onMarkerClick
}: MarketplaceMapProps) {
  const navigate = useNavigate();
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  // 1. Sync: Clean up stale refs when activities list changes
  useEffect(() => {
    const validIds = new Set(activities.map(a => a.id));
    Object.keys(markerRefs.current).forEach(id => {
      if (!validIds.has(id)) {
        delete markerRefs.current[id];
      }
    });
  }, [activities]);

  // 2. Interaction: Open popup programmatically
  useEffect(() => {
    // Prioritize hover for immediate feedback, fallback to selected
    const id = hoveredActivityId || activeActivityId;
    if (!id) return;

    // Small delay to ensure marker is mounted and map has processed moves
    const timer = setTimeout(() => {
      const marker = markerRefs.current[id];
      if (marker) {
        marker.openPopup();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [activeActivityId, hoveredActivityId]);

  const markers = useMemo(() => {
    return activities.map((activity) => {
      const position = parsePoint(activity.location_blurred);
      if (!position) return null;

      const categoryIcon = getCategoryIcon(activity.title, activity.category);
      const spotsLeft = activity.max_participants - activity.approved_count;
      const isNew = activity.approved_count === 0;
      const isActive = activeActivityId === activity.id || hoveredActivityId === activity.id;

      // Custom high-quality DivIcon
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div class="relative group cursor-pointer transition-all duration-300">
            <div class="flex items-center justify-center w-10 h-10 bg-white rounded-2xl shadow-xl border-2 ${isActive ? 'border-[#064E3B] scale-110' : 'border-gray-100 hover:border-[#064E3B]/40 hover:scale-105'} transition-all duration-300 overflow-hidden">
              <div class="absolute inset-0 ${isActive ? 'bg-[#064E3B]/5' : 'bg-transparent group-hover:bg-[#064E3B]/5'} transition-colors"></div>
              <span class="text-xl relative z-10">${categoryIcon}</span>
            </div>
            ${spotsLeft <= 3 && spotsLeft > 0 ? `
              <div class="absolute -top-2 -right-2 bg-orange-600 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce shadow-md">
                ${spotsLeft}
              </div>
            ` : ''}
            ${isNew ? `
               <div class="absolute -top-1 -left-1 bg-[#064E3B] w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm"></div>
            ` : ''}
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      return (
        <Marker 
          key={activity.id} 
          position={position}
          icon={customIcon}
          ref={(ref) => { markerRefs.current[activity.id] = ref; }}
          eventHandlers={{
            mouseover: () => onActivityHover?.(activity.id),
            mouseout: () => onActivityHover?.(null),
            click: () => onMarkerClick?.(activity.id)
          }}
        >
          <Popup className="activity-discovery-popup" minWidth={320}>
            <div className="overflow-hidden rounded-2xl bg-white">
              {/* Hero Image */}
              <div className="relative h-36 w-full">
                <ActivityImage 
                  title={activity.title} 
                  category={activity.category} 
                  className="h-full w-full object-cover" 
                />
                <div className="absolute top-4 left-4 flex gap-2">
                   {isNew && (
                     <span className="px-2.5 py-1 bg-[#064E3B] text-[9px] font-bold text-white uppercase tracking-widest rounded-lg shadow-lg">New Activity</span>
                   )}
                </div>
                <div className="absolute bottom-4 right-4 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[10px] font-bold text-gray-900 uppercase tracking-widest border border-white/50 shadow-sm">
                   {activity.venue_locality || 'Nearby'}
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-5">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-gray-900 leading-snug text-base line-clamp-2 tracking-tight uppercase">
                    {activity.title}
                  </h4>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-black text-[#064E3B] border border-gray-200 uppercase">
                          {activity.host_display_name?.slice(0, 1) || 'H'}
                       </div>
                       <p className="text-xs font-bold text-gray-700 uppercase tracking-tight">{activity.host_display_name}</p>
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-50 rounded-md border border-gray-100">
                      <span className="text-[10px] font-black text-[#064E3B]">⭐ {activity.host_reliability_score || '5.0'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-gray-900 font-bold text-xs">
                    <Users size={14} className="text-gray-400" />
                    <span>{activity.approved_count} joined</span>
                  </div>
                  <div className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                    spotsLeft <= 3 && spotsLeft > 0 ? "bg-orange-50 text-orange-600" : "bg-gray-50 text-gray-500"
                  )}>
                     {spotsLeft === 0 ? 'FULL' : `${spotsLeft} spots left`}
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
                    Join Now
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      );
    }).filter(m => m !== null);
  }, [activities, activeActivityId, hoveredActivityId, navigate, onActivityHover, onMarkerClick]);

  return (
    <div className="h-full w-full relative">
      {/* Empty State Overlay */}
      {activities.length === 0 && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/60 backdrop-blur-[2px] pointer-events-none">
          <div className="bg-white p-12 rounded-3xl shadow-2xl border border-[#E5E7EB] text-center space-y-6 max-w-sm pointer-events-auto">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
               <Search size={40} />
            </div>
            <div className="space-y-2">
              <h4 className="text-xl font-bold text-gray-900 uppercase tracking-tight">No activities here</h4>
              <p className="text-xs text-gray-500 font-medium leading-relaxed uppercase tracking-wider">Try expanding your search radius or initiate a new intent.</p>
            </div>
            <Link to="/activities/create" className="inline-block bg-[#064E3B] text-white px-10 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-[#064E3B]/20">
              Launch Activity
            </Link>
          </div>
        </div>
      )}

      <div className="h-full w-full rounded-none overflow-hidden relative z-0">
        <MapContainer 
          center={[12.9716, 77.5946]} 
          zoom={13} 
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
          className="z-0"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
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
            {markers}
          </MarkerClusterGroup>
          <ZoomControls />
        </MapContainer>
      </div>
    </div>
  );
}
