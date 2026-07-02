import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, MapPin, Calendar, Clock, Loader2, Sparkles, Check } from 'lucide-react';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MysteryVenuePickerModalProps {
  challengeId: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { venue_name: string; venue_lat: number; venue_lng: number; scheduled_at?: string }) => void;
  isSubmitting?: boolean;
}

function LocationSelector({ position, setPosition }: { position: [number, number]; setPosition: (pos: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return <Marker position={position} />;
}

const POPULAR_VENUES = [
  { name: 'Third Wave Coffee - Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'Blue Tokai Coffee Roasters', lat: 12.9716, lng: 77.5946 },
  { name: 'Cubbon Park Main Entrance', lat: 12.9779, lng: 77.5952 },
  { name: 'Toit Brewpub - Indiranagar', lat: 12.9791, lng: 77.6408 },
];

export const MysteryVenuePickerModal: React.FC<MysteryVenuePickerModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
}) => {
  const [venueName, setVenueName] = useState('');
  const [position, setPosition] = useState<[number, number]>([12.9716, 77.5946]); // Bangalore default
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  if (!isOpen) return null;

  const handleSelectPopular = (v: { name: string; lat: number; lng: number }) => {
    setVenueName(v.name);
    setPosition([v.lat, v.lng]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!venueName.trim()) return;

    let scheduled_at: string | undefined = undefined;
    if (scheduledDate && scheduledTime) {
      scheduled_at = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    }

    onConfirm({
      venue_name: venueName.trim(),
      venue_lat: position[0],
      venue_lng: position[1],
      scheduled_at,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white shadow-xl border border-slate-200 rounded-3xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-50 to-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
            <MapPin className="w-5 h-5 text-[#064E3B]" />
            Set Meeting Point & Schedule
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 transition p-1 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Popular Suggestions */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              Quick Pick Verified Trust Venues
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {POPULAR_VENUES.map((v) => (
                <button
                  type="button"
                  key={v.name}
                  onClick={() => handleSelectPopular(v)}
                  className={`text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
                    venueName === v.name
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className="truncate">{v.name}</span>
                  {venueName === v.name && <Check className="w-3.5 h-3.5 flex-shrink-0 text-[#064E3B]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Venue Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Venue / Landmark Name</label>
            <input
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="e.g. Starbucks Koramangala, Table 4"
              required
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>

          {/* Interactive Map */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Pin Meeting Coordinates on Map</span>
              <span className="text-[10px] font-mono text-slate-500">
                {position[0].toFixed(4)}, {position[1].toFixed(4)}
              </span>
            </label>
            <div className="h-48 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
              <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationSelector position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            <p className="text-[11px] text-slate-500 italic">Click anywhere on the map to place the meeting marker.</p>
          </div>

          {/* Schedule Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                Meetup Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                Meetup Time
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!venueName.trim() || isSubmitting}
              className="flex-1 px-4 py-2.5 bg-[#064E3B] hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              Confirm Meeting Point
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
