import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import ActivityImage from '@/components/activities/ActivityImage';
import { Users, ExternalLink, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Fix for default marker icons in Leaflet + React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MarketplaceMapProps {
  activities: any[];
  userLocation?: { lat: number; lng: number };
  activeActivityId?: string | null;
  onActivityHover?: (id: string | null) => void;
  onMarkerClick?: (id: string) => void;
}

function ChangeView({ center, zoom }: { center: [number, number], zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom || map.getZoom(), {
      animate: true,
      duration: 1
    });
  }, [center, zoom, map]);
  return null;
}

export default function MarketplaceMap({ 
  activities, 
  userLocation, 
  activeActivityId,
  onActivityHover,
  onMarkerClick
}: MarketplaceMapProps) {
  const navigate = useNavigate();
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]); // Bangalore default

  useEffect(() => {
    if (activeActivityId) {
      const active = activities.find(a => a.id === activeActivityId);
      if (active) {
        const point = parsePoint(active.location_blurred || active.location_point);
        if (point) setMapCenter(point);
      }
    } else if (userLocation) {
      setMapCenter([userLocation.lat, userLocation.lng]);
    }
  }, [activeActivityId, userLocation, activities]);

  const parsePoint = (point: any): [number, number] | null => {
    if (!point) return null;
    if (typeof point === 'object' && point.x && point.y) {
      return [point.y, point.x];
    }
    // Handle string format if necessary (e.g. "POINT(lng lat)")
    if (typeof point === 'string' && point.startsWith('POINT')) {
        const coords = point.match(/\((.*)\)/)?.[1].split(' ');
        if (coords && coords.length === 2) {
            return [parseFloat(coords[1]), parseFloat(coords[0])];
        }
    }
    return null;
  };

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-gray-100 shadow-inner bg-gray-50">
      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={mapCenter} />

        {activities.map((activity) => {
          const position = parsePoint(activity.location_blurred);
          if (!position) {
            console.warn(`[MarketplaceMap] Skipping activity ${activity.id} due to invalid coordinates:`, activity.location_blurred);
            return null;
          }

          const isActive = activeActivityId === activity.id;
          const spotsLeft = activity.max_participants - activity.approved_count;
          const isNew = activity.approved_count === 0;

          return (
            <Marker 
              key={activity.id} 
              position={position}
              eventHandlers={{
                mouseover: () => onActivityHover?.(activity.id),
                mouseout: () => onActivityHover?.(null),
                click: () => {
                  onMarkerClick?.(activity.id);
                }
              }}
              opacity={isActive ? 1 : 0.8}
            >
              <Popup className="activity-popup">
                <div className="w-72 overflow-hidden rounded-2xl space-y-0 shadow-2xl">
                  <div className="relative">
                    <ActivityImage 
                      title={activity.title} 
                      category={activity.category} 
                      className="h-36 w-full" 
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                       {isNew && (
                         <span className="px-2 py-0.5 bg-trust-blue text-[8px] font-black text-white uppercase tracking-widest rounded shadow-lg">New</span>
                       )}
                    </div>
                    {spotsLeft <= 3 && spotsLeft > 0 && (
                      <div className="absolute top-3 right-3 bg-orange-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-lg">
                        {spotsLeft} left
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-4 bg-white">
                    <div className="space-y-1">
                      <h4 className="font-black text-gray-900 leading-tight text-md line-clamp-2">
                        {activity.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                           <p className="text-[10px] font-black text-gray-700 uppercase">{activity.host_display_name}</p>
                           {activity.host_identity_tier >= 2 && <ShieldCheck size={10} className="text-trust-green" />}
                        </div>
                        <span className="text-[10px] text-gray-300">•</span>
                        <p className="text-[10px] font-black text-trust-green uppercase">⭐ {activity.host_reliability_score || '5.0'}</p>
                      </div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase truncate">{activity.venue_locality}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                      <div className="flex items-center gap-1.5 text-gray-900 font-black text-[10px]">
                        <Users size={12} className={cn(isNew ? "text-gray-300" : "text-trust-blue")} />
                        {isNew ? 'New Activity' : `${activity.approved_count} Joined`}
                      </div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                         {activity.max_participants} Max
                      </div>
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/activities/${activity.id}`);
                      }}
                      className="w-full bg-trust-green text-white py-2.5 rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-trust-green/20"
                    >
                      View Details
                      <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
