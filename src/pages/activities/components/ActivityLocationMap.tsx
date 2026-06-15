import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ShieldCheck, ShieldAlert, MapPin } from 'lucide-react';
import MapSkeleton from '@/components/ui/MapSkeleton';

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface ActivityLocationMapProps {
  activityData: any;
  isRevealed: boolean;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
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

export default function ActivityLocationMap({ activityData, isRevealed }: ActivityLocationMapProps) {
  const position = parsePoint(isRevealed ? activityData.location_point : activityData.location_blurred);
  
  if (!position) return (
    <div className="h-64 w-full bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 border-dashed">
       <div className="text-center space-y-2 opacity-40">
         <MapPin size={32} className="mx-auto" />
         <p className="text-[10px] font-black uppercase tracking-widest">Location Data Syncing...</p>
       </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-trust-green">
           <MapPin size={20} />
           <h2 className="text-sm font-black uppercase tracking-widest">Location</h2>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
          isRevealed ? 'bg-trust-green/5 text-trust-green border-trust-green/20' : 'bg-amber-50 text-amber-600 border-amber-200'
        }`}>
          {isRevealed ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
          {isRevealed ? 'Exact Location Revealed' : 'Privacy: Blurred Location'}
        </div>
      </div>

      <div className="h-80 w-full rounded-2xl overflow-hidden border border-gray-100 shadow-xl relative group">
        <MapSkeleton />
        <MapContainer center={position} zoom={15} className="h-full w-full relative z-10">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ChangeView center={position} />
          
          {isRevealed ? (
            <Marker position={position} />
          ) : (
            <Circle 
              center={position} 
              radius={200} 
              pathOptions={{ 
                fillColor: '#064E3B', 
                fillOpacity: 0.15, 
                color: '#064E3B', 
                weight: 1, 
                dashArray: '5, 5' 
              }} 
            />
          )}
        </MapContainer>

        {!isRevealed && (
          <div className="absolute inset-x-4 bottom-4 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-2xl border border-gray-100 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600">
                 <ShieldAlert size={18} />
               </div>
               <div>
                 <p className="text-[10px] font-black text-gray-900 uppercase">Proximity Only</p>
                 <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tight">Exact venue revealed upon host approval.</p>
               </div>
             </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-5 bg-gray-50 rounded-xl border border-gray-100">
           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Locality</p>
           <p className="text-sm font-black text-gray-900 uppercase">{activityData.venue_locality}</p>
        </div>
        <div className="p-5 bg-gray-50 rounded-xl border border-gray-100">
           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Venue</p>
           <p className="text-sm font-black text-gray-900 uppercase truncate">
             {isRevealed ? activityData.venue_name : 'Hidden Landmark'}
           </p>
        </div>
      </div>
    </div>
  );
}
