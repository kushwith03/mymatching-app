import { Mail, Smartphone } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TrustPortfolioProps {
  phoneVerified: boolean;
}

export default function TrustPortfolio({ phoneVerified }: TrustPortfolioProps) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-8 lg:p-10 shadow-soft space-y-6">
      <h3 className="text-[9px] lg:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Trust Portfolio</h3>
      <p className="text-sm lg:text-base text-gray-600 font-medium leading-relaxed italic">
        "I joined MyMatching to find reliable people for outdoor activities and study groups. I value punctuality and respect in every meetup."
      </p>
      
      <div className="pt-6 border-t border-gray-50 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100 text-gray-400">
          <Mail size={14} className="text-[#064E3B]" />
          <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">Email Verified</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100 text-gray-400">
          <Smartphone size={14} className={cn(phoneVerified && "text-[#064E3B]")} />
          <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">Mobile Linked</span>
        </div>
      </div>
    </div>
  );
}
