import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { triggerSos } from '@/features/dating/api/datingApi';
import { ShieldAlert, PhoneCall, X, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { EmergencyContactsSection } from './EmergencyContactsSection';
import { BlockReportSection } from './BlockReportSection';
import { CancelMeetupSection } from './CancelMeetupSection';

interface SafetyCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeChallengeId?: string;
  partnerId?: string;
  partnerName?: string;
}

export const SafetyCenterModal: React.FC<SafetyCenterModalProps> = ({
  isOpen,
  onClose,
  activeChallengeId,
  partnerId,
  partnerName,
}) => {
  const queryClient = useQueryClient();
  const [sosSuccess, setSosSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const sosMutation = useMutation({
    mutationFn: async () => {
      let lat: number | undefined;
      let lng: number | undefined;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch (e) {
        // ignore GPS failure during emergency SOS
      }
      return triggerSos({
        challenge_id: activeChallengeId,
        latitude: lat,
        longitude: lng,
        reason: 'Emergency Panic Button triggered from Safety Center',
      });
    },
    onSuccess: (res) => {
      setSosSuccess(res.message || 'SOS Emergency Protocol Activated.');
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      queryClient.invalidateQueries({ queryKey: ['mysteryInvitations'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to trigger SOS');
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="safety-center-title"
        className="bg-surface shadow-elevation-3 border border-surface-dim rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-surface border-b border-surface-dim p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-red-600 font-extrabold text-lg">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <span id="safety-center-title">MyMatching Trust & Safety Center</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Safety Center"
            className="text-text-secondary hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Emergency SOS Banner */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center space-y-3">
            <h4 className="text-red-600 font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Instant Emergency Protocol
            </h4>
            <p className="text-xs text-red-800 max-w-sm mx-auto">
              If you feel unsafe or experience a security incident during a real-world challenge, press below to instantly notify our 24/7 moderation desk and alert your emergency contacts.
            </p>
            {sosSuccess ? (
              <div className="bg-red-100 border border-red-300 text-red-700 p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                {sosSuccess}
              </div>
            ) : (
              <button
                onClick={() => sosMutation.mutate()}
                disabled={sosMutation.isPending}
                className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-lg transition transform hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                {sosMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <PhoneCall className="w-5 h-5 animate-bounce" />}
                TRIGGER EMERGENCY SOS ALERT
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="bg-red-950/80 border border-red-800 p-3 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Trusted Emergency Contacts */}
          <EmergencyContactsSection isOpen={isOpen} setErrorMsg={setErrorMsg} />

          {/* Block & Report Partner (Only if in a challenge/context) */}
          {partnerId && (
            <BlockReportSection partnerId={partnerId} partnerName={partnerName} setErrorMsg={setErrorMsg} />
          )}

          {/* Challenge Cancellation (Only if in an active challenge) */}
          {activeChallengeId && (
            <CancelMeetupSection activeChallengeId={activeChallengeId} partnerName={partnerName} setErrorMsg={setErrorMsg} />
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-canvas border-t border-surface-dim text-right">
          <button onClick={onClose} className="px-5 py-2 bg-canvas hover:bg-slate-700 text-text-secondary font-bold text-xs rounded-xl transition">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
