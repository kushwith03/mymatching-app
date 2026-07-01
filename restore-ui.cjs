const fs = require('fs');

let content = fs.readFileSync('src/pages/dating/DatingHome.tsx', 'utf8');

// Add useNavigate
if (!content.includes('useNavigate')) {
  content = content.replace(
    'import { useQuery, useQueryClient } from "@tanstack/react-query";',
    'import { useQuery, useQueryClient } from "@tanstack/react-query";\nimport { useNavigate } from "react-router-dom";'
  );
  content = content.replace(
    'export const DatingHome: React.FC = () => {\n  const queryClient = useQueryClient();',
    'export const DatingHome: React.FC = () => {\n  const queryClient = useQueryClient();\n  const navigate = useNavigate();'
  );
}

// Replace Pending with Verify Button
const pendingStr = `<span className="text-xs font-bold text-slate-500  bg-slate-50  px-3 py-1 rounded-full border border-slate-200 ">
                    Pending
                  </span>`;
const pendingAlternative = `<span className="text-xs font-bold text-text-secondary bg-canvas px-3 py-1 rounded-full border border-surface-dim">
                    Pending
                  </span>`;

const verifyButton = `<button 
                    onClick={() => navigate('/profile')}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
                  >
                    Verify
                  </button>`;

if (content.includes(pendingStr)) {
  content = content.replace(pendingStr, verifyButton);
} else if (content.includes(pendingAlternative)) {
  content = content.replace(pendingAlternative, verifyButton);
} else {
  // Regex fallback just in case
  content = content.replace(/<span[^>]*>\s*Pending\s*<\/span>/g, verifyButton);
}

// Split View replacement
const startStr = `if (!profile) {\n    return (\n      <div className="max-w-xl mx-auto py-8 px-4 animate-fade-in">`;
const splitViewContent = `if (!profile) {
    return (
      <div className="w-full h-full p-0 animate-fade-in flex flex-col">
        <div className="bg-surface flex-1 overflow-hidden flex flex-col md:flex-row min-h-[calc(100vh)]">
          {/* Left Column: Pitch & Trust Engine Explanation */}
          <div className="md:w-5/12 bg-gradient-to-br from-[#064E3B] via-emerald-800 to-teal-950 p-10 lg:p-14 text-text-primary flex flex-col justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10 space-y-8">
              <div className="w-20 h-20 rounded-3xl bg-surface/10 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                <Heart size={40} className="text-emerald-700 fill-current" />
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
                  <ShieldCheck size={20} className="text-emerald-700" /> Identity Verified
                </div>
                <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
                  <Sparkles size={20} className="text-emerald-700" /> Curated Mystery Dates
                </div>
                <div className="flex items-center gap-3 text-sm font-bold text-emerald-200">
                  <CheckCircle2 size={20} className="text-emerald-700" /> Escrow-Backed Commitment
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Onboarding Form */}
          <div className="md:w-7/12 bg-surface p-6 lg:p-12 overflow-y-auto custom-scrollbar flex flex-col justify-center">
            <div className="max-w-xl mx-auto w-full">
              <div className="mb-8">
                <h2 className="text-3xl font-black text-text-primary tracking-tight">
                  Dating & Connections
                </h2>
                <p className="text-sm text-text-secondary mt-2">
                  Complete these steps to unlock discovery.
                </p>
              </div>`;

if (content.includes(startStr)) {
  const endBannerIdx = content.indexOf('{/* Form */}');
  const part1 = content.substring(0, content.indexOf(startStr));
  const part2 = content.substring(endBannerIdx);
  content = part1 + splitViewContent + '\n\n          ' + part2;
  
  // also need to close the extra div tags at the very end of onboarding
  const onboardingEnd = content.indexOf('return (', content.indexOf('return (', endBannerIdx) + 1); // find the next return
  if (onboardingEnd > 0) {
    // we need to add two extra closing divs before the `);` of the first return
    const beforeOnboardingEnd = content.lastIndexOf(');', onboardingEnd);
    if (beforeOnboardingEnd > 0) {
      content = content.substring(0, beforeOnboardingEnd) + '      </div>\n    </div>\n' + content.substring(beforeOnboardingEnd);
    }
  }
}

fs.writeFileSync('src/pages/dating/DatingHome.tsx', content, 'utf8');
console.log('Restored Split View & Verify button');
