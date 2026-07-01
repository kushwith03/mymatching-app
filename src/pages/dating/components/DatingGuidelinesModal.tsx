import React from 'react';
import { X, ShieldCheck } from 'lucide-react';

interface DatingGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatingGuidelinesModal: React.FC<DatingGuidelinesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-surface border border-surface-dim rounded-2xl max-w-2xl w-full overflow-hidden shadow-elevation-3 flex flex-col max-h-[90vh]"
      >
        <div className="p-5 border-b border-surface-dim flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#064E3B] font-extrabold text-lg">
            <ShieldCheck className="w-6 h-6" />
            <span>Dating Community Guidelines (Draft)</span>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-text-primary">
          <p>
            Welcome to the MyMatching Dating Module. To ensure the safety and trust of our community, all members must adhere to the following guidelines:
          </p>

          <div className="space-y-2">
            <h3 className="font-bold text-base">1. Real Identity & Authentic Representation</h3>
            <p className="text-text-secondary">
              You must be exactly who you say you are. All photos must be recent and accurately represent your physical appearance. Identity verification is required, and any attempt to misrepresent your identity will result in a permanent ban.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-base">2. Respectful Communication</h3>
            <p className="text-text-secondary">
              Harassment, hate speech, explicit content, and unsolicited inappropriate messages are strictly prohibited. The Trust Engine actively monitors reports, and violations will severely impact your Reliability Score.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-base">3. Real-World Accountability</h3>
            <p className="text-text-secondary">
              When you commit to a date or a real-world meetup, you are expected to show up. "Flaking" or "no-shows" will permanently damage your Trust Score and may revoke your access to the dating module entirely.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-base">4. Safety First</h3>
            <p className="text-text-secondary">
              Always prioritize your safety. Meet in public spaces, use the Trust & Safety Center during real-world challenges, and report any suspicious behavior immediately.
            </p>
          </div>

        </div>

        <div className="p-5 border-t border-surface-dim flex justify-end bg-canvas">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#064E3B] text-white font-bold hover:bg-emerald-900 transition-all shadow-sm"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
