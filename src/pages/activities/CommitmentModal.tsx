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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-3 text-trust-green">
            <ShieldCheck size={28} />
            <h2 className="text-2xl font-bold">Reliability Commitment</h2>
          </div>

          <div className="space-y-4">
            <p className="text-trust-blue leading-relaxed">
              MyMatching is built on real-world trust. By requesting to join, you commit to showing up or canceling with at least 2 hours notice.
            </p>

            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex gap-3 text-amber-800">
              <AlertCircle size={20} className="shrink-0" />
              <div className="text-sm space-y-2">
                <p className="font-bold">Important Rules:</p>
                <ul className="list-disc pl-4 space-y-1 font-medium">
                  <li>No-shows result in a significant reliability penalty.</li>
                  <li>Frequent cancellations may restrict your account.</li>
                  <li>Hosts value reliable participants above all else.</li>
                </ul>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-foreground mb-2">
                Intro Message (Optional)
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi! I'm interested in joining because..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all resize-none text-sm"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3 rounded-xl font-bold text-trust-blue hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(message)}
              disabled={isLoading}
              className="flex-1 bg-trust-green text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-trust-green/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Requesting...' : 'I Commit & Join'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
