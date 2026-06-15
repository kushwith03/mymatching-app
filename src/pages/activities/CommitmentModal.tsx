import { useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-text-primary/60 backdrop-blur-sm">
      <div className="bg-surface rounded-lg shadow-elevation-3 w-full max-w-lg overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-500 ease-out border border-surface-dim">
        <div className="p-10 space-y-8">
          <div className="flex items-center gap-4 text-primary border-b border-surface-dim pb-6">
            <ShieldCheck size={32} />
            <div className="space-y-1">
              <h2 className="text-xl font-black uppercase tracking-tight">Integrity Protocol</h2>
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">Reliability Confirmation</p>
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-sm text-trust-indigo font-medium leading-relaxed">
              MyMatching is an intent-first marketplace. By requesting access, you commit to presence or cancellation with <strong>2-hour notice</strong>.
            </p>

            <div className="bg-reliability-amber/10 p-6 rounded-lg border border-reliability-amber/20 flex gap-4 text-reliability-amber">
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
              <label className="block text-[10px] font-black text-text-secondary uppercase tracking-widest">
                Message to Organizer
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your skill level or specific goals..."
                className="w-full px-4 py-3 rounded-lg border border-surface-dim bg-canvas focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm font-medium text-text-primary"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              variant="ghost"
              onClick={onClose}
              className="flex-1 py-6 uppercase text-xs tracking-widest"
            >
              Withdraw
            </Button>
            <Button
              variant="primary"
              onClick={() => onConfirm(message)}
              isLoading={isLoading}
              className="flex-1 py-6 shadow-elevation-2 uppercase text-xs tracking-widest"
            >
              Commit & Request
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
