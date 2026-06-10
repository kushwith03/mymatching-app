import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { MapPin, CheckCircle, Navigation, AlertCircle } from 'lucide-react';

interface CheckInControlProps {
  activityId: string;
  isHost: boolean;
}

export default function CheckInControl({ activityId, isHost }: CheckInControlProps) {
  const queryClient = useQueryClient();
  const [locationError, setLocationError] = useState<string | null>(null);

  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ['my-attendance', activityId],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${activityId}/attendance/my-status`);
      return data.attendance;
    },
    enabled: !isHost,
  });

  const checkInMutation = useMutation({
    mutationFn: async (coords: { lat: number; lng: number }) => {
      const { data } = await api.post(`/activities/${activityId}/attendance/check-in`, coords);
      return data.attendance;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-attendance', activityId] });
    },
  });

  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        checkInMutation.mutate(coords);
      },
      () => {
        setLocationError('Please enable location access to check in.');
      }
    );
  };

  if (isHost) return null;
  if (isLoading) return <div className="h-20 bg-gray-50 rounded-2xl animate-pulse" />;
  if (!attendanceData) return null;

  const isCheckedIn = attendanceData.status === 'CHECKED_IN' || attendanceData.status === 'HOST_CONFIRMED';

  return (
    <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground">Attendance Check-In</h3>
        {isCheckedIn ? (
          <span className="flex items-center gap-1 text-trust-green text-xs font-bold uppercase tracking-wider">
            <CheckCircle size={14} /> Verified
          </span>
        ) : (
          <span className="text-amber-600 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
             <Navigation size={14} className="animate-pulse" /> Awaiting Arrival
          </span>
        )}
      </div>

      {!isCheckedIn ? (
        <div className="space-y-4">
          <p className="text-sm text-trust-blue leading-relaxed">
            Please check in once you arrive at the venue. Your GPS location must be within 100m.
          </p>
          <button
            onClick={handleCheckIn}
            disabled={checkInMutation.isPending}
            className="w-full flex items-center justify-center gap-2 bg-trust-green text-white py-3 rounded-xl font-bold shadow-lg shadow-trust-green/20 hover:opacity-90 transition-all disabled:opacity-50"
          >
            <MapPin size={18} />
            {checkInMutation.isPending ? 'Verifying Location...' : 'Confirm Arrival (GPS)'}
          </button>
          {locationError && (
            <p className="text-xs text-trust-red font-medium flex items-center gap-1">
              <AlertCircle size={12} /> {locationError}
            </p>
          )}
          {checkInMutation.error && (
            <p className="text-xs text-trust-red font-medium flex items-center gap-1 leading-normal">
              <AlertCircle size={12} className="shrink-0" /> 
              {(checkInMutation.error as any).response?.data?.error || 'Check-in failed'}
            </p>
          )}
        </div>
      ) : (
        <div className="p-4 bg-trust-green/5 rounded-2xl border border-trust-green/10">
          <p className="text-sm text-trust-green font-medium">
            Success! Your attendance has been verified via {attendanceData.check_in_method === 'GPS' ? 'GPS' : 'Host Confirmation'}.
          </p>
          <p className="text-[10px] text-trust-blue mt-1 font-bold uppercase">
            Distance: {Math.round(attendanceData.distance_from_venue)}m from venue
          </p>
        </div>
      )}
    </div>
  );
}
