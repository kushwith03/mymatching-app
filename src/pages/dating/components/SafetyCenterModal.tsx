import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listEmergencyContacts,
  addEmergencyContact,
  deleteEmergencyContact,
  triggerSos,
  blockUser,
  reportUser,
  cancelChallenge,
} from '@/lib/datingApi';
import { ShieldAlert, PhoneCall, Plus, Trash2, X, AlertTriangle, CheckCircle2, Loader2, ShieldCheck, Ban, Flag } from 'lucide-react';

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
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');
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

  // Safety Action states
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportCategory, setReportCategory] = useState<'HARASSMENT' | 'SPAM' | 'SAFETY' | 'NO_SHOW' | 'OTHER'>('SAFETY');
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);
  const [blockSuccess, setBlockSuccess] = useState<string | null>(null);

  // Mutations for safety actions
  const cancelMutation = useMutation({
    mutationFn: () => cancelChallenge(activeChallengeId!, cancelReason),
    onSuccess: (res) => {
      setCancelSuccess(res.message || 'Challenge cancelled successfully.');
      setCancelReason('');
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
      queryClient.invalidateQueries({ queryKey: ['mysteryInvitations'] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to cancel meetup');
    },
  });

  const blockMutation = useMutation({
    mutationFn: () => blockUser(partnerId!),
    onSuccess: () => {
      setBlockSuccess('User has been blocked. They will no longer appear in your discovery feed.');
      queryClient.invalidateQueries({ queryKey: ['datingMatches'] });
      queryClient.invalidateQueries({ queryKey: ['mysteryHistory'] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to block user');
    },
  });

  const reportMutation = useMutation({
    mutationFn: () => reportUser({
      reported_user_id: partnerId!,
      category: reportCategory,
      reason: reportReason,
    }),
    onSuccess: () => {
      setReportSuccess('Your report has been logged and sent to the moderation desk.');
      setReportReason('');
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to submit report');
    },
  });


  const { data: contacts, isLoading: loadingContacts } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: listEmergencyContacts,
    enabled: isOpen,
  });

  const addMutation = useMutation({
    mutationFn: () => addEmergencyContact({ name, phone, relationship }),
    onSuccess: () => {
      setName('');
      setPhone('');
      setRelationship('');
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to add contact');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEmergencyContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergencyContacts'] });
    },
  });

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
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
        className="bg-slate-950 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-red-400 font-extrabold text-lg">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <span id="safety-center-title">MyMatching Trust & Safety Center</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Safety Center"
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Emergency SOS Banner */}
          <div className="bg-red-950/40 border border-red-800/60 rounded-2xl p-5 text-center space-y-3">
            <h4 className="text-red-300 font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Instant Emergency Protocol
            </h4>
            <p className="text-xs text-red-200/80 max-w-sm mx-auto">
              If you feel unsafe or experience a security incident during a real-world challenge, press below to instantly notify our 24/7 moderation desk and alert your emergency contacts.
            </p>
            {sosSuccess ? (
              <div className="bg-red-900/80 border border-red-500 text-white p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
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
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Trusted Emergency Contacts ({contacts?.length || 0}/3)
              </h4>
              <span className="text-[11px] text-slate-400">Notified via SMS during alerts</span>
            </div>

            {loadingContacts ? (
              <div className="flex justify-center py-6">
                <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
              </div>
            ) : contacts && contacts.length > 0 ? (
              <div className="space-y-2.5">
                {contacts.map((c) => (
                  <div key={c.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex justify-between items-center">
                    <div>
                      <h5 className="text-xs font-bold text-slate-200">{c.name}</h5>
                      <p className="text-[11px] text-slate-400 font-mono">{c.phone} • <span className="text-emerald-400">{c.relationship}</span></p>
                    </div>
                    <button
                      onClick={() => deleteMutation.mutate(c.id)}
                      disabled={deleteMutation.isPending}
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-3 bg-slate-900/40 rounded-xl border border-slate-800/60">
                No emergency contacts configured yet.
              </p>
            )}

            {/* Form to Add Contact */}
            {(!contacts || contacts.length < 3) && (
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3">
                <h5 className="text-xs font-bold text-slate-300">Add Trusted Contact</h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Phone (e.g. +1...)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Relationship"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  onClick={() => addMutation.mutate()}
                  disabled={!name || !phone || !relationship || addMutation.isPending}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  {addMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  Save Trusted Contact
                </button>
              </div>
            )}
          </div>


          {/* Block & Report Partner (Only if in a challenge/context) */}
          {partnerId && (
            <div className="border-t border-slate-800/80 pt-5 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Ban className="w-4 h-4 text-red-400" />
                Moderate Participant: {partnerName || 'Partner'}
              </h4>

              {blockSuccess ? (
                <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {blockSuccess}
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to block ${partnerName || 'this user'}? This will immediately end matches and chats.`)) {
                      blockMutation.mutate();
                    }
                  }}
                  disabled={blockMutation.isPending}
                  className="w-full py-2 bg-red-950/40 hover:bg-red-950 border border-red-800/50 text-red-200 hover:text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  {blockMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ban className="w-3.5 h-3.5" />}
                  Block {partnerName || 'Partner'}
                </button>
              )}

              {reportSuccess ? (
                <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {reportSuccess}
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3">
                  <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Flag className="w-3.5 h-3.5 text-amber-400" />
                    File Safety Report
                  </h5>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Report Category</label>
                    <select
                      value={reportCategory}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      onChange={(e) => setReportCategory(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="SAFETY">Safety Concerns / Harassment</option>
                      <option value="NO_SHOW">No-Show / Late Arrival</option>
                      <option value="SPAM">Fake Profile / Spam</option>
                      <option value="OTHER">Other Issues</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Reason / Details</label>
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Please provide specific details for the moderation team..."
                      className="w-full h-16 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>
                  <button
                    onClick={() => reportMutation.mutate()}
                    disabled={reportReason.length < 5 || reportMutation.isPending}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    {reportMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Flag className="w-3.5 h-3.5" />}
                    Submit Report to Admin
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Challenge Cancellation (Only if in an active challenge) */}
          {activeChallengeId && (
            <div className="border-t border-slate-800/80 pt-5 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Cancel Active Meetup
              </h4>

              {cancelSuccess ? (
                <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {cancelSuccess}
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3">
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    ⚠️ Cancelling a meetup will instantly notify {partnerName || 'your partner'}. If you report a <strong>no-show or fake check-in</strong>, the system will apply a Reliability Score penalty to their account.
                  </p>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Why are you cancelling? (e.g. Partner never showed up, fake location coordinates, plans changed...)"
                    className="w-full h-16 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                  />
                  <button
                    onClick={() => cancelMutation.mutate()}
                    disabled={!cancelReason || cancelMutation.isPending}
                    className="w-full py-2 bg-amber-600/90 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    {cancelMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    Confirm Cancellation
                  </button>
                </div>
              )}
            </div>
          )}
        </div>


        {/* Footer */}
        <div className="p-4 bg-slate-900/80 border-t border-slate-800 text-right">
          <button onClick={onClose} className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
