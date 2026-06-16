import { MapPin } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function MapSkeleton() {
  return (
    <div className="absolute inset-0 z-0 bg-[#E8EAED] overflow-hidden">
      {/* Animated Shimmer Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
      
      {/* Map Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, #9CA3AF 1px, transparent 1px),
            linear-gradient(to bottom, #9CA3AF 1px, transparent 1px)
          `,
          backgroundSize: '120px 120px'
        }}
      />
      
      {/* Main Arterial Roads (Diagonal Lines) */}
      <div className="absolute top-1/4 left-0 w-[150%] h-4 bg-white/40 rotate-[15deg] transform origin-top-left rounded-full blur-[1px]" />
      <div className="absolute top-2/3 right-0 w-[120%] h-3 bg-white/30 -rotate-[25deg] transform origin-bottom-right rounded-full blur-[1px]" />
      <div className="absolute top-0 left-1/3 w-2 h-[150%] bg-white/40 rotate-[5deg] transform origin-top blur-[1px]" />

      {/* Water Body / Park Placeholders */}
      <div className="absolute top-[10%] right-[10%] w-64 h-48 bg-blue-100/30 rounded-[40px] blur-md transform rotate-12" />
      <div className="absolute bottom-[20%] left-[15%] w-48 h-32 bg-green-100/30 rounded-[30px] blur-md transform -rotate-12" />

      {/* Dummy Pins */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Center Pin */}
        <div className="relative animate-pulse">
           <MapPin size={32} className="text-[#064E3B] fill-white" />
           <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-black/20 blur-[2px] rounded-[50%]" />
        </div>
        
        {/* Surrounding Pins */}
        <div className="absolute top-[30%] left-[25%] opacity-40">
           <MapPin size={24} className="text-[#064E3B] fill-white" />
        </div>
        <div className="absolute top-[60%] right-[30%] opacity-40">
           <MapPin size={24} className="text-[#064E3B] fill-white" />
        </div>
        <div className="absolute bottom-[25%] left-[45%] opacity-40">
           <MapPin size={24} className="text-[#064E3B] fill-white" />
        </div>
      </div>
    </div>
  );
}
