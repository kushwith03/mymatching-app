import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, MapPin, Loader2 } from "lucide-react";

// Fix for default marker icons
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
  onLocationSelect: (location: {
    lat: number;
    lng: number;
    address: string;
    locality: string;
  }) => void;
  initialLat?: number | null;
  initialLng?: number | null;
  error?: string;
}

function LocationMarker({
  position,
  setPosition,
  onLocationSelect,
}: {
  position: [number, number];
  setPosition: (p: [number, number]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onLocationSelect: any;
}) {
  useMapEvents({
    click(e) {
      const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      fetchAddress(e.latlng.lat, e.latlng.lng);
    },
  });

  const fetchAddress = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      );
      const data = await response.json();
      const address = data.display_name;
      const locality =
        data.address.suburb ||
        data.address.neighbourhood ||
        data.address.city_district ||
        data.address.town ||
        data.address.city ||
        "";
      onLocationSelect({ lat, lng, address, locality });
    } catch (error) {
      console.error("Error fetching address:", error);
    }
  };

  return <Marker position={position} />;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
}

export default function LocationPicker({
  onLocationSelect,
  initialLat,
  initialLng,
  error,
}: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number]>([
    initialLat || 12.9716,
    initialLng || 77.5946,
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const newLat = parseFloat(lat);
        const newLng = parseFloat(lon);
        const newPos: [number, number] = [newLat, newLng];
        setPosition(newPos);

        // Fetch details for locality
        const detailRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}&zoom=18&addressdetails=1`,
        );
        const detailData = await detailRes.json();
        const locality =
          detailData.address.suburb ||
          detailData.address.neighbourhood ||
          detailData.address.city_district ||
          detailData.address.town ||
          detailData.address.city ||
          "";

        onLocationSelect({
          lat: newLat,
          lng: newLng,
          address: display_name,
          locality,
        });
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), handleSearch())
          }
          placeholder="Search for venue or area..."
          className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold shadow-inner text-sm"
        />
        <button
          type="button"
          onClick={handleSearch}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
        >
          {isSearching ? (
            <Loader2 size={18} className="animate-spin text-trust-green" />
          ) : (
            <MapPin size={18} className="text-trust-green" />
          )}
        </button>
      </div>

      <div
        className={`h-64 w-full rounded-2xl overflow-hidden border ${error ? "border-red-400 shadow-[0_0_0_4px_rgba(239,68,68,0.1)]" : "border-gray-100 shadow-inner"}`}
      >
        <MapContainer
          center={position}
          zoom={15}
          className="h-full w-full relative z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ChangeView center={position} />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onLocationSelect={onLocationSelect}
          />
        </MapContainer>
      </div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
        Click on the map to fine-tune the exact location
      </p>
    </div>
  );
}
