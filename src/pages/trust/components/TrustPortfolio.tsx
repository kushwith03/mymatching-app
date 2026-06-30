import { Mail, Smartphone } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TrustPortfolioProps {
  phoneVerified: boolean;
}

export default function TrustPortfolio({ phoneVerified }: TrustPortfolioProps) {
  return (
    <div className="bg-surface border border-surface-dim rounded-2xl lg:rounded-[32px] p-6 lg:p-10 shadow-elevation-1 space-y-6">
      <h3 className="text-[9px] lg:text-[10px] font-black text-text-secondary opacity-60 uppercase tracking-[0.2em]">
        Trust Portfolio
      </h3>
      <p className="text-sm lg:text-base text-text-primary opacity-80 font-medium leading-relaxed italic">
        "I joined MyMatching to find reliable people for outdoor activities and
        study groups. I value punctuality and respect in every meetup."
      </p>

      <div className="pt-6 border-t border-surface-dim flex flex-wrap gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-canvas rounded-xl border border-surface-dim text-text-secondary">
          <Mail size={14} className="text-primary" />
          <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">
            Email Verified
          </span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-canvas rounded-xl border border-surface-dim text-text-secondary">
          <Smartphone
            size={14}
            className={cn(phoneVerified && "text-primary")}
          />
          <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-tight">
            Mobile Linked
          </span>
        </div>
      </div>
    </div>
  );
}
