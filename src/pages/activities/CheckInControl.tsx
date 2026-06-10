import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { MapPin, CheckCircle, Navigation, AlertCircle, ShieldCheck } from 'lucide-react';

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
  if (isLoading) return <div className="h-24 bg-white border border-gray-100 rounded-lg animate-pulse" />;
  if (!attendanceData) return null;

  const isCheckedIn = attendanceData.status === 'CHECKED_IN' || attendanceData.status === 'HOST_CONFIRMED';

  return (
    <div className="p-8 bg-white border border-gray-200 rounded-lg shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-gray-50 pb-4">
        <div className="space-y-0.5">
           <h3 className="text-xs font-black text-foreground uppercase tracking-widest">Presence Verification</h3>
           <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Proof of Attendance</p>
        </div>
        {isCheckedIn ? (
          <span className="flex items-center gap-2 text-trust-green text-[10px] font-black uppercase tracking-[0.2em] bg-trust-green/5 px-3 py-1 rounded-lg">
            <CheckCircle size={14} /> Verified
          </span>
        ) : (
          <span className="text-amber-600 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 bg-amber-50 px-3 py-1 rounded-lg animate-pulse">
             <Navigation size={14} /> Arrival Pending
          </span>
        )}
      </div>

      {!isCheckedIn ? (
        <div className="space-y-6">
          <div className="flex gap-4">
             <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-trust-blue shrink-0 border border-gray-100">
               <ShieldCheck size={20} />
             </div>
             <p className="text-xs text-trust-blue font-medium leading-relaxed">
               Verified check-in requires GPS proximity of <strong>100m</strong>. Data is securely logged for trust audit.
             </p>
          </div>
          
          <button
            onClick={handleCheckIn}
            disabled={checkInMutation.isPending}
            className="w-full flex items-center justify-center gap-3 bg-trust-green text-white py-4 rounded-lg font-black uppercase tracking-widest shadow-lg shadow-trust-green/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 text-xs"
          >
            <MapPin size={18} />
            {checkInMutation.isPending ? 'Triangulating Location...' : 'Confirm Arrival (GPS)'}
          </button>
          
          {(locationError || checkInMutation.error) && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex gap-3 text-trust-red">
               <AlertCircle size={16} className="shrink-0" />
               <p className="text-[10px] font-black uppercase leading-normal tracking-tight">
                  {locationError || (checkInMutation.error as any).response?.data?.error || 'Check-in failure'}
               </p>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 bg-trust-green/5 rounded-lg border border-trust-green/10 space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-trust-green text-white flex items-center justify-center shadow-sm">
                <CheckCircle size={16} />
             </div>
             <p className="text-sm text-trust-green font-black uppercase tracking-tight">
               Location Sync Successful
             </p>
          </div>
          <div className="pt-4 border-t border-trust-green/10 flex justify-between items-center text-[10px] font-black text-trust-blue uppercase tracking-widest">
             <span>Method: {attendanceData.check_in_method}</span>
             <span>Dist: {Math.round(attendanceData.distance_from_venue)}m</span>
          </div>
        </div>
      )}
    </div>
  );
}
