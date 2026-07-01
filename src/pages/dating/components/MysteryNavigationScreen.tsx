import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MysteryChallenge,
  performMysteryGpsCheckIn,
  completeMysteryChallenge,
} from '@/lib/datingApi';
import {
  Navigation,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Loader2,
  ShieldCheck,
  PartyPopper,
  ShieldAlert,
  Star,
} from 'lucide-react';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MysteryNavigationScreenProps {
  challenge: MysteryChallenge;
  currentUserId: string;
  onOpenSafety?: () => void;
  onOpenRating?: () => void;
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

export const MysteryNavigationScreen: React.FC<MysteryNavigationScreenProps> = ({
  challenge,
  currentUserId,
  onOpenSafety,
  onOpenRating,
}) => {
  const queryClient = useQueryClient();
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const venuePos: [number, number] = [challenge.venue_lat || 0, challenge.venue_lng || 0];

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser');
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setGeoError(null);
      },
      () => {
        setGeoError('Unable to retrieve GPS coordinates. Please enable location permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const checkInMutation = useMutation({
    mutationFn: (coords: [number, number]) => performMysteryGpsCheckIn(challenge.id, coords[0], coords[1]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      setErrorMessage(null);
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      if (err.message?.startsWith('TOO_FAR_FROM_VENUE:')) {
        const dist = err.message.split(':')[1];
        setErrorMessage(`Check-in failed: You are still ${dist} meters away. Must be within 100m perimeter.`);
      } else {
        setErrorMessage(err.message || 'GPS Check-In failed.');
      }
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => completeMysteryChallenge(challenge.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      if (onOpenRating) {
        onOpenRating();
      }
    },
  });

  const isSender = currentUserId === challenge.match_id || Boolean(challenge.sender_arrived_at && !challenge.receiver_arrived_at);
  const myArrival = isSender ? challenge.sender_arrived_at : challenge.receiver_arrived_at;
  const partnerArrival = isSender ? challenge.receiver_arrived_at : challenge.sender_arrived_at;
  const isInProgress = challenge.status === 'IN_PROGRESS';
  const isCompleted = challenge.status === 'COMPLETED';

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden p-5 space-y-5 animate-fadeIn shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
            <Navigation className="w-4 h-4 animate-bounce" />
            Live Trust Perimeter Navigation
          </div>
          <h4 className="text-lg font-extrabold text-white mt-0.5 flex items-center gap-2">
            {challenge.venue_name || 'Designated Meeting Point'}
            {isInProgress && (
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] px-2 py-0.5 rounded font-mono uppercase">
                Challenge In Progress
              </span>
            )}
          </h4>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {challenge.scheduled_at && (
            <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Scheduled: {new Date(challenge.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
          {onOpenSafety && (
            <button
              onClick={onOpenSafety}
              className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
              title="Emergency SOS & Safety Center"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
              SOS
            </button>
          )}
        </div>
      </div>

      {/* Map Display */}
      <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-800 relative shadow-inner">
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
        
        <div className="absolute bottom-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-[11px] text-slate-200 flex items-center gap-2 shadow-lg">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
          <span>100m Geofence Active</span>
          {userPos && (
            <span className="text-emerald-300 font-mono font-bold">
              ({Math.round(calculateDistance(userPos[0], userPos[1], venuePos[0], venuePos[1]))}m away)
            </span>
          )}
        </div>
      </div>

      {geoError && (
        <div className="bg-amber-950/80 border border-amber-800 p-3 rounded-xl text-xs text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>{geoError}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-950/80 border border-red-800 p-3 rounded-xl text-xs text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Checkpoint Statuses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center justify-between text-xs">
          <span className="text-slate-400 font-semibold">Your Arrival Status</span>
          {myArrival ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Verified Arrived
            </span>
          ) : (
            <span className="text-amber-400 font-semibold">En Route...</span>
          )}
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center justify-between text-xs">
          <span className="text-slate-400 font-semibold">Partner Arrival</span>
          {isInProgress || partnerArrival ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Partner Arrived
            </span>
          ) : (
            <span className="text-slate-500 font-semibold">Waiting at venue...</span>
          )}
        </div>
      </div>


      {/* Action Triggers */}
      {!isCompleted && (
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {!isInProgress && (
            <>
              <button
                onClick={() => userPos ? checkInMutation.mutate(userPos) : checkInMutation.mutate(venuePos)}
                disabled={checkInMutation.isPending}
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {checkInMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Verify 100m GPS Arrival (Unlock 100% Reveal)
              </button>

              <button
                onClick={() => checkInMutation.mutate(venuePos)}
                disabled={checkInMutation.isPending}
                className="px-3 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition"
                title="Simulate GPS check-in at exact venue coordinates for demonstration"
              >
                Demo GPS Check-In
              </button>
            </>
          )}

          {isInProgress && (
            <button
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              {completeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <PartyPopper className="w-4 h-4" />}
              Complete Mystery Challenge
            </button>
          )}
        </div>
      )}

      {(isCompleted || completeMutation.isSuccess) && onOpenRating && (
        <button
          onClick={onOpenRating}
          className="w-full px-4 py-3.5 bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 animate-bounce"
        >
          <Star className="w-4 h-4 fill-current text-amber-300" />
          Submit Verified Safety & Trust Rating
        </button>
      )}
    </div>
  );
};
