import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import MarkerClusterGroup from 'react-leaflet-cluster';
import ActivityImage from '@/components/activities/ActivityImage';
import { Users, ExternalLink, ShieldCheck, Search } from 'lucide-react';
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

  // 1. Auto-fit activities on initial load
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

  // 2. Center on active activity
  useEffect(() => {
    if (activeActivityId) {
      const active = activities.find(a => a.id === activeActivityId);
      if (active) {
        const point = parsePoint(active.location_blurred || active.location_point);
        if (point) {
          map.setView([point[0], point[1]], 16, { animate: true });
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
  onActivityHover,
  onMarkerClick
}: MarketplaceMapProps) {
  const navigate = useNavigate();
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  // 3. Open popup programmatically when activeActivityId changes
  useEffect(() => {
    if (activeActivityId && markerRefs.current[activeActivityId]) {
      markerRefs.current[activeActivityId]?.openPopup();
    }
  }, [activeActivityId]);

  const markers = useMemo(() => {
    return activities.map((activity) => {
      const position = parsePoint(activity.location_blurred);
      if (!position) return null;

      const categoryIcon = getCategoryIcon(activity.title, activity.category);
      const spotsLeft = activity.max_participants - activity.approved_count;
      const isNew = activity.approved_count === 0;

      // Custom high-quality DivIcon
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div class="relative group cursor-pointer">
            <div class="flex items-center justify-center w-10 h-10 bg-white rounded-2xl shadow-xl border-2 ${activeActivityId === activity.id ? 'border-trust-green scale-125' : 'border-gray-100 hover:border-trust-green'} transition-all duration-300">
              <span class="text-xl">${categoryIcon}</span>
            </div>
            ${spotsLeft <= 3 && spotsLeft > 0 ? `
              <div class="absolute -top-2 -right-2 bg-orange-500 text-white text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                ${spotsLeft}
              </div>
            ` : ''}
            ${isNew ? `
               <div class="absolute -top-1 -left-1 bg-trust-blue w-3 h-3 rounded-full border-2 border-white"></div>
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
          <Popup className="activity-discovery-popup" minWidth={280}>
            <div className="overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
              {/* Hero Image */}
              <div className="relative h-32 w-full">
                <ActivityImage 
                  title={activity.title} 
                  category={activity.category} 
                  className="h-full w-full object-cover" 
                />
                <div className="absolute top-3 left-3 flex gap-2">
                   {isNew && (
                     <span className="px-2 py-0.5 bg-trust-blue text-[8px] font-black text-white uppercase tracking-widest rounded shadow-lg">New Activity</span>
                   )}
                </div>
                <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/40 backdrop-blur-md rounded text-[9px] font-black text-white uppercase tracking-widest border border-white/20">
                   {activity.venue_locality || 'Nearby'}
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-black text-gray-900 leading-tight text-sm line-clamp-2 uppercase tracking-tight">
                    {activity.title}
                  </h4>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                       <div className="w-5 h-5 rounded-md bg-gray-50 flex items-center justify-center text-[8px] font-black text-trust-green border border-gray-100">
                          {activity.host_display_name?.slice(0, 2) || 'H'}
                       </div>
                       <p className="text-[10px] font-black text-gray-700 uppercase">{activity.host_display_name}</p>
                       {activity.host_identity_tier >= 2 && <ShieldCheck size={10} className="text-trust-green fill-trust-green/10" />}
                    </div>
                    <span className="text-gray-300 text-[10px]">•</span>
                    <p className="text-[10px] font-black text-trust-green uppercase">⭐ {activity.host_reliability_score || '5.0'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-1.5 text-gray-900 font-black text-[10px]">
                    <Users size={12} className={cn(isNew ? "text-gray-300" : "text-trust-blue")} />
                    <span>{isNew ? '0' : activity.approved_count} Joined</span>
                  </div>
                  <div className={cn(
                    "text-[10px] font-black uppercase tracking-tighter",
                    spotsLeft <= 3 && spotsLeft > 0 ? "text-orange-500" : "text-gray-400"
                  )}>
                     {spotsLeft === 0 ? 'FULL' : `${spotsLeft} Spots Left`}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link 
                    to={`/activities/${activity.id}`}
                    className="bg-gray-50 text-trust-blue py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-all border border-gray-100"
                  >
                    Quick View
                  </Link>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/activities/${activity.id}`);
                    }}
                    className="bg-trust-green text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:opacity-90 transition-all shadow-lg shadow-trust-green/20"
                  >
                    Join
                    <ExternalLink size={12} />
                  </button>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      );
    }).filter(m => m !== null);
  }, [activities, activeActivityId, navigate, onActivityHover, onMarkerClick]);

  return (
    <div className="h-full w-full relative">
      {/* Empty State Overlay */}
      {activities.length === 0 && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/60 backdrop-blur-[2px] pointer-events-none">
          <div className="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 text-center space-y-6 max-w-sm pointer-events-auto">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
               <Search size={40} />
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-black text-gray-900 uppercase tracking-tight">No activities here</h4>
              <p className="text-xs text-trust-blue font-bold uppercase opacity-60">Try expanding your search radius or initiate a new intent.</p>
            </div>
            <Link to="/activities/create" className="inline-block bg-trust-green text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-trust-green/20">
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
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
