import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MysteryChallenge, performMysteryGpsCheckIn, completeMysteryChallenge } from '@/features/dating/api/datingApi';
import { AlertTriangle } from 'lucide-react';
import { MysteryNavigationHeader } from './MysteryNavigationHeader';
import { MysteryNavigationMap } from './MysteryNavigationMap';
import { MysteryNavigationStatuses } from './MysteryNavigationStatuses';
import { MysteryNavigationActions } from './MysteryNavigationActions';

interface MysteryNavigationScreenProps {
  challenge: MysteryChallenge;
  currentUserId: string;
  onOpenSafety?: () => void;
  onOpenRating?: () => void;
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
    <div className="bg-slate-950 border border-surface-dim rounded-2xl overflow-hidden p-5 space-y-5 animate-fadeIn shadow-2xl">
      <MysteryNavigationHeader
        challenge={challenge}
        isInProgress={isInProgress}
        onOpenSafety={onOpenSafety}
      />

      <MysteryNavigationMap
        venuePos={venuePos}
        userPos={userPos}
      />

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

      <MysteryNavigationStatuses
        myArrival={myArrival}
        partnerArrival={partnerArrival}
        isInProgress={isInProgress}
      />

      <MysteryNavigationActions
        isCompleted={isCompleted}
        isInProgress={isInProgress}
        userPos={userPos}
        venuePos={venuePos}
        checkInMutation={checkInMutation}
        completeMutation={completeMutation}
        onOpenRating={onOpenRating}
      />
    </div>
  );
};
