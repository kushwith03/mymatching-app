import React from "react";
import { Heart, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

export const DatingOnboardingHero: React.FC = () => {
  return (
    <div className="md:w-5/12 bg-gradient-to-br from-[#064E3B] via-emerald-800 to-teal-950 p-10 lg:p-14 text-white flex flex-col justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      <div className="relative z-10 space-y-8">
        <div className="w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
          <Heart size={40} className="text-emerald-300 fill-current" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Enable Romantic connections
          </h1>
          <p className="text-emerald-100/90 text-sm lg:text-base leading-relaxed max-w-sm">
            Activate your Romantic Intent on your Universal Profile.
            Experience real-world connections backed by our Trust Engine,
            guaranteeing a <strong>&lt; 5% no-show rate</strong>.
          </p>
        </div>

        <div className="pt-8 space-y-4 border-t border-white/10">
          <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
            <ShieldCheck size={20} className="text-emerald-300" /> Identity Verified
          </div>
          <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
            <Sparkles size={20} className="text-emerald-300" /> Curated Mystery Dates
          </div>
          <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
            <CheckCircle2 size={20} className="text-emerald-300" /> Escrow-Backed Commitment
          </div>
        </div>
      </div>
    </div>
  );
};
