import { useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';

interface CommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (message: string) => void;
  isLoading: boolean;
}

export default function CommitmentModal({ isOpen, onClose, onConfirm, isLoading }: CommitmentModalProps) {
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200 border border-gray-100">
        <div className="p-10 space-y-8">
          <div className="flex items-center gap-4 text-trust-green border-b border-gray-50 pb-6">
            <ShieldCheck size={32} />
            <div className="space-y-1">
              <h2 className="text-xl font-black uppercase tracking-tight">Integrity Protocol</h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Reliability Confirmation</p>
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-sm text-trust-blue font-medium leading-relaxed">
              MyMatching is an intent-first marketplace. By requesting access, you commit to presence or cancellation with <strong>2-hour notice</strong>.
            </p>

            <div className="bg-amber-50 p-6 rounded-lg border border-amber-100 flex gap-4 text-amber-900">
              <AlertCircle size={24} className="shrink-0" />
              <div className="text-xs space-y-3 font-bold uppercase tracking-tight leading-relaxed">
                <p>Enforcement Notice:</p>
                <ul className="list-disc pl-4 space-y-2 opacity-80">
                  <li>No-shows trigger automated -1.00 RS penalty.</li>
                  <li>Account exclusion active for 24h post-violation.</li>
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Message to Organizer
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your skill level or specific goals..."
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all resize-none text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-lg font-black text-trust-blue hover:bg-gray-50 transition-colors uppercase text-xs tracking-widest"
            >
              Withdraw
            </button>
            <button
              onClick={() => onConfirm(message)}
              disabled={isLoading}
              className="flex-1 bg-trust-green text-white px-6 py-4 rounded-lg font-black shadow-lg shadow-trust-green/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 uppercase text-xs tracking-widest"
            >
              {isLoading ? 'Verifying...' : 'Commit & Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
