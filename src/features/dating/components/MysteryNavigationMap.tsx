import React from 'react';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MysteryNavigationMapProps {
  venuePos: [number, number];
  userPos: [number, number] | null;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export const MysteryNavigationMap: React.FC<MysteryNavigationMapProps> = ({ venuePos, userPos }) => {
  return (
    <div className="h-64 w-full rounded-2xl overflow-hidden border border-surface-dim relative shadow-inner">
      <MapContainer
        center={venuePos}
        zoom={16}
        className="h-full w-full"
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        
        <Circle
          center={venuePos}
          radius={100}
          pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.15, weight: 2 }}
        />

        <Marker position={venuePos} />

        {userPos && (
          <Marker position={userPos}>
          </Marker>
        )}
      </MapContainer>
      
      <div className="absolute bottom-3 left-3 z-[400] bg-surface shadow-sm backdrop-blur-md px-3 py-1.5 rounded-xl border border-surface-dim text-[11px] text-text-primary flex items-center gap-2 shadow-lg">
        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
        <span>100m Geofence Active</span>
        {userPos && (
          <span className="text-emerald-300 font-mono font-bold">
            ({Math.round(calculateDistance(userPos[0], userPos[1], venuePos[0], venuePos[1]))}m away)
          </span>
        )}
      </div>
    </div>
  );
};
