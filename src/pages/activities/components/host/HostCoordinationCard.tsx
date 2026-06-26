import { MessageSquare } from 'lucide-react';

interface HostCoordinationCardProps {
  approvedGuestsCount: number;
  onOpenCoordination: () => void;
}

export default function HostCoordinationCard({ approvedGuestsCount, onOpenCoordination }: HostCoordinationCardProps) {
  return (
    <div className="bg-[#064E3B] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft-xl space-y-4 lg:space-y-6 text-white relative overflow-hidden">
      <div className="space-y-2 relative z-10">
        <h4 className="text-base lg:text-lg font-bold uppercase tracking-tight">Coordination</h4>
        <p className="text-[9px] font-medium text-white/60 leading-relaxed uppercase tracking-wider">
          Verified guests can see group messages.
        </p>
      </div>
      <button 
        onClick={onOpenCoordination}
        disabled={approvedGuestsCount === 0}
        className="w-full py-3.5 bg-white text-[#064E3B] rounded-xl lg:rounded-2xl font-bold text-[10px] lg:text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all disabled:opacity-30 relative z-10"
      >
        <MessageSquare size={16} />
        Message Group
      </button>
      <MessageSquare size={120} className="absolute -right-8 -bottom-8 text-white/[0.03] -rotate-12" />
    </div>
  );
}
