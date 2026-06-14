import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import ActivityImage from '@/components/activities/ActivityImage';
import { Users, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export default function MarketplaceMap({ 
  activities, 
  userLocation, 
  activeActivityId,
  onActivityHover 
}: MarketplaceMapProps) {
  const navigate = useNavigate();
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]); // Bangalore default

  useEffect(() => {
    if (userLocation) {
      setMapCenter([userLocation.lat, userLocation.lng]);
    } else if (activities.length > 0 && (activities[0].location_blurred || activities[0].location_point)) {
      // If we have activities but no user location, center on first activity
      // location_point might be a string or object from PostGIS/Knex
      const point = activities[0].location_blurred || activities[0].location_point;
      if (typeof point === 'object' && point.x && point.y) {
          setMapCenter([point.y, point.x]);
      }
    }
  }, [userLocation, activities]);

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
          if (!position) return null;

          const isActive = activeActivityId === activity.id;
          const spotsLeft = activity.max_participants - activity.approved_count;

          return (
            <Marker 
              key={activity.id} 
              position={position}
              eventHandlers={{
                mouseover: () => onActivityHover?.(activity.id),
                mouseout: () => onActivityHover?.(null),
                click: () => navigate(`/activities/${activity.id}`)
              }}
              opacity={isActive ? 1 : 0.8}
            >
              <Popup className="activity-popup">
                <div className="w-64 overflow-hidden rounded-xl space-y-0">
                  <ActivityImage 
                    title={activity.title} 
                    category={activity.category} 
                    className="h-32 w-full rounded-t-lg" 
                  />
                  <div className="p-4 space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-black text-gray-900 leading-tight text-sm line-clamp-1">
                        {activity.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-black text-trust-green uppercase">⭐ {activity.host_reliability_score || '5.0'}</p>
                        <span className="text-[10px] text-gray-300">•</span>
                        <p className="text-[10px] font-bold text-gray-500 uppercase">{activity.venue_locality}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                      <div className="flex items-center gap-1.5 text-gray-900 font-black text-[10px]">
                        <Users size={12} className="text-gray-400" />
                        {activity.approved_count} Joined
                      </div>
                      {spotsLeft > 0 && (
                        <div className="text-[10px] font-black text-orange-500">
                          {spotsLeft} spots left
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/activities/${activity.id}`);
                      }}
                      className="w-full bg-trust-green text-white py-2 rounded-lg font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-trust-green/20"
                    >
                      Join Now
                      <ExternalLink size={12} />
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
