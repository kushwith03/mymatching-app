import React from "react";
import { Lock } from "lucide-react";

interface SecureMysteryImageProps {
  challengeId: string;
  photoUrl: string;
  is100: boolean;
  is50: boolean;
  blurClass: string;
  partnerName: string;
}

export const SecureMysteryImage: React.FC<SecureMysteryImageProps> = ({
  challengeId,
  photoUrl,
  is100,
  is50,
  blurClass,
  partnerName,
}) => {
  return (
    <>
      {/* SVG Noise Filter Header Definition */}
      <svg className="hidden">
        <filter id={`anti-deblur-noise-${challengeId}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </svg>
      <div
        className="relative w-44 h-44 rounded-2xl overflow-hidden bg-slate-100 border-2 border-emerald-500/20 shadow-inner flex-shrink-0 select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Anti-Download / Anti-Screenshot Transparent Guard Overlay */}
        <div
          className="absolute inset-0 z-20 cursor-default bg-transparent"
          onContextMenu={(e) => e.preventDefault()}
          title={
            is100 ? partnerName : "Face reveal tied to meetup milestones"
          }
        />

        {/* SVG Noise Overlay for Blurred States */}
        {!is100 && (
          <div
            className="absolute inset-0 z-10 pointer-events-none opacity-40 mix-blend-overlay"
            style={{ filter: `url(#anti-deblur-noise-${challengeId})` }}
          />
        )}

        {/* Lock Icon Overlay when blurred */}
        {!is100 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/30 backdrop-blur-[1px] pointer-events-none text-white">
            <Lock className="w-8 h-8 text-emerald-400 drop-shadow-md mb-1 animate-pulse" />
            <span className="text-[10px] font-extrabold tracking-widest uppercase bg-white text-slate-800 shadow-sm px-2 py-0.5 rounded border border-slate-200">
              {is50 ? "50% Clarity" : "20% Clarity"}
            </span>
          </div>
        )}

        <img
          src={photoUrl}
          alt="Partner Mystery Profile"
          draggable={false}
          className={`w-full h-full object-cover transition-all duration-1000 ease-in-out pointer-events-none ${blurClass}`}
        />
      </div>
    </>
  );
};
