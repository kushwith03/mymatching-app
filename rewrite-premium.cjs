const fs = require('fs');
const path = require('path');

const datingDir = path.join(__dirname, 'src', 'pages', 'dating');

// DatingChatScreen.tsx
let chat = fs.readFileSync(path.join(datingDir, 'components', 'DatingChatScreen.tsx'), 'utf8');

// Global structural changes for Chat Screen
chat = chat.replace('bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl shadow-2xl', 'bg-surface border border-surface-dim shadow-elevation-2');
chat = chat.replace('w-full md:w-80 border-r border-slate-800/80 flex flex-col', 'w-full md:w-80 border-r border-surface-dim flex flex-col bg-canvas');
chat = chat.replace('p-5 border-b border-slate-800/80 bg-slate-900/80', 'p-5 border-b border-surface-dim bg-canvas');
chat = chat.replace('text-white tracking-wide', 'text-text-primary tracking-wide');
chat = chat.replace('divide-y divide-slate-800/40', 'divide-y divide-surface-dim');
chat = chat.replace('text-slate-400 text-sm', 'text-text-secondary text-sm');
chat = chat.replace('text-xs text-slate-500 mt-1', 'text-xs text-text-secondary mt-1');
chat = chat.replace('hover:bg-slate-800/60', 'hover:bg-surface');
chat = chat.replace('bg-slate-800/90 border-l-4 border-emerald-400', 'bg-surface border-l-4 border-[#064E3B]');
chat = chat.replace('font-bold text-slate-100 text-sm', 'font-bold text-text-primary text-sm');
chat = chat.replace('text-[11px] text-slate-500 font-medium', 'text-[11px] text-text-secondary font-medium');
chat = chat.replace('text-xs text-slate-400 truncate mt-0.5', 'text-xs text-text-secondary truncate mt-0.5');

// Right panel
chat = chat.replace('flex-1 flex flex-col bg-slate-900/40', 'flex-1 flex flex-col bg-surface');
chat = chat.replace('bg-[#064E3B]/30 border border-emerald-500/20', 'bg-emerald-50 border border-emerald-100 shadow-sm');
chat = chat.replace('text-emerald-400 shadow-xl', 'text-[#064E3B]');
chat = chat.replace('text-lg font-bold text-white', 'text-lg font-bold text-text-primary');
chat = chat.replace('text-xs text-slate-400 mt-2', 'text-xs text-text-secondary mt-2');

// Header
chat = chat.replace('p-4 border-b border-slate-800/80 bg-slate-900/80 flex items-center justify-between shadow-md', 'p-4 border-b border-surface-dim bg-surface flex items-center justify-between shadow-sm z-10');
chat = chat.replace('bg-slate-800 text-slate-300 hover:text-white', 'bg-canvas text-text-secondary hover:text-text-primary border border-surface-dim');
chat = chat.replace('font-bold text-white text-sm', 'font-bold text-text-primary text-sm');
chat = chat.replace('text-[11px] text-slate-400', 'text-[11px] text-text-secondary');

// Message Area
chat = chat.replace('flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar flex flex-col', 'flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar flex flex-col bg-canvas');
chat = chat.replace('bg-slate-800/30 rounded-2xl border border-slate-800', 'bg-surface rounded-2xl border border-surface-dim shadow-sm');
chat = chat.replace('text-sm font-semibold text-slate-300', 'text-sm font-semibold text-text-primary');

// Message Bubbles
chat = chat.replace('text-white rounded-br-xs border border-emerald-500/30', 'text-white rounded-br-xs shadow-md border border-[#064E3B]/20');
chat = chat.replace('bg-slate-800/90 text-slate-100 rounded-bl-xs border border-slate-700/60', 'bg-surface text-text-primary rounded-bl-xs border border-surface-dim shadow-sm');
chat = chat.replace('text-[10px] text-slate-500', 'text-[10px] text-text-secondary');
chat = chat.replace('w-3.5 h-3.5 text-emerald-400 inline', 'w-3.5 h-3.5 text-[#064E3B] inline');

// Typing Indicator
chat = chat.replace('bg-slate-800/80 border border-slate-700/60', 'bg-surface border border-surface-dim shadow-sm');
chat = chat.replace('text-emerald-400 font-medium', 'text-[#064E3B] font-bold');
chat = chat.replace('bg-emerald-400', 'bg-[#064E3B]'); // typing dots

// Image Prompt
chat = chat.replace('bg-slate-800/90 border-t border-slate-700/60', 'bg-canvas border-t border-surface-dim');
chat = chat.replace('bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500', 'bg-surface border border-surface-dim rounded-xl px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]');

// Input Form
chat = chat.replace('p-3 border-t border-slate-800/80 bg-slate-900/90', 'p-3 border-t border-surface-dim bg-surface z-10');
chat = chat.replace('bg-emerald-500/20 text-emerald-400 border-emerald-500/40', 'bg-emerald-50 text-[#064E3B] border-[#064E3B]/30');
chat = chat.replace('bg-slate-800 text-slate-400 border-slate-700 hover:text-white', 'bg-canvas text-text-secondary border-surface-dim hover:text-text-primary hover:bg-surface');
chat = chat.replace('bg-slate-800/80 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/30', 'bg-canvas border border-surface-dim rounded-2xl px-4 py-2.5 text-sm text-text-primary placeholder-slate-400 focus:outline-none focus:border-[#064E3B]/60 focus:ring-1 focus:ring-[#064E3B]/20');

fs.writeFileSync(path.join(datingDir, 'components', 'DatingChatScreen.tsx'), chat, 'utf8');
console.log('Fixed DatingChatScreen');


// MysteryChallengeScreen.tsx
let mystery = fs.readFileSync(path.join(datingDir, 'components', 'MysteryChallengeScreen.tsx'), 'utf8');

// Container
mystery = mystery.replace('bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl flex flex-col', 'bg-surface border border-surface-dim rounded-2xl shadow-elevation-2 flex flex-col');
mystery = mystery.replace('p-4 border-b border-slate-800 bg-slate-900/80 flex', 'p-4 border-b border-surface-dim bg-canvas rounded-t-2xl flex');
mystery = mystery.replace('text-white text-lg', 'text-text-primary text-lg');
mystery = mystery.replace('bg-slate-800 text-slate-300 hover:text-white', 'bg-surface text-text-secondary hover:text-text-primary border border-surface-dim shadow-sm');
mystery = mystery.replace('bg-slate-900/60 p-6', 'bg-canvas p-6');

// Cards inside Mystery
mystery = mystery.replace(/bg-slate-900\/90 border border-slate-800/g, 'bg-surface border border-surface-dim shadow-sm hover:shadow-md transition-shadow');
mystery = mystery.replace(/text-slate-200/g, 'text-text-primary');
mystery = mystery.replace(/text-slate-400/g, 'text-text-secondary');
mystery = mystery.replace(/bg-slate-800/g, 'bg-canvas');
mystery = mystery.replace(/bg-slate-900\/60 border border-slate-800/g, 'bg-surface border border-surface-dim shadow-sm');
mystery = mystery.replace(/bg-slate-900\/80 border border-slate-800/g, 'bg-surface border border-surface-dim shadow-sm');

// Special buttons / tabs in Mystery
mystery = mystery.replace('bg-slate-800/80 hover:bg-slate-700 text-emerald-400 border border-slate-700', 'bg-canvas hover:bg-surface text-[#064E3B] border border-surface-dim shadow-sm');
mystery = mystery.replace('border-slate-700 hover:border-slate-600', 'border-surface-dim hover:border-[#064E3B]');
mystery = mystery.replace('text-slate-300', 'text-text-primary');

fs.writeFileSync(path.join(datingDir, 'components', 'MysteryChallengeScreen.tsx'), mystery, 'utf8');
console.log('Fixed MysteryChallengeScreen');


// SwipeScreen.tsx
let swipe = fs.readFileSync(path.join(datingDir, 'components', 'SwipeScreen.tsx'), 'utf8');
swipe = swipe.replace('bg-surface-dim border border-surface', 'bg-surface border border-surface-dim shadow-elevation-2');
swipe = swipe.replace('text-slate-800 dark:text-white', 'text-text-primary');
swipe = swipe.replace('text-slate-500 dark:text-slate-400', 'text-text-secondary');
fs.writeFileSync(path.join(datingDir, 'components', 'SwipeScreen.tsx'), swipe, 'utf8');
console.log('Fixed SwipeScreen');


// DatingHome.tsx modifications for premium empty states and grids
let datingHome = fs.readFileSync(path.join(datingDir, 'DatingHome.tsx'), 'utf8');

// Remove dark mode classes carefully from DatingHome instead of \s{2,}
datingHome = datingHome.replace(/dark:[a-zA-Z0-9\-\/\[\]#]+/g, '');

// The grid items
datingHome = datingHome.replace(/bg-slate-800 hover:bg-slate-700 text-slate-300/g, 'bg-canvas hover:bg-surface text-text-secondary border border-surface-dim shadow-sm');
datingHome = datingHome.replace(/bg-slate-900/g, 'bg-[#064E3B]');
datingHome = datingHome.replace(/text-emerald-400/g, 'text-emerald-300'); // for dark headers
datingHome = datingHome.replace(/bg-slate-800\/50 border border-slate-700/g, 'bg-surface border border-surface-dim shadow-sm');
datingHome = datingHome.replace(/bg-slate-900\/60 border border-slate-800/g, 'bg-surface border border-surface-dim shadow-sm');
datingHome = datingHome.replace(/bg-slate-800/g, 'bg-canvas');
datingHome = datingHome.replace(/text-slate-400/g, 'text-text-secondary');
datingHome = datingHome.replace(/text-slate-200/g, 'text-text-primary');

// Re-apply the Split View Layout that I did in Step 146
datingHome = datingHome.replace('return (\n    <div className="flex flex-col items-center justify-center min-h-[60vh]">\n      <div className="w-10 h-10 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />\n      <p className="text-xs font-bold text-text-secondary uppercase tracking-wider mt-4">\n        Initializing Trust Engine...\n      </p>\n    </div>\n  );\n}', 'return (\n    <div className="flex flex-col items-center justify-center min-h-[60vh]">\n      <div className="w-10 h-10 rounded-full border-4 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />\n      <p className="text-xs font-bold text-text-secondary uppercase tracking-wider mt-4">\n        Initializing Trust Engine...\n      </p>\n    </div>\n  );\n}'); // no-op just finding context
// Actually, I can just patch the split-view directly with multi_replace_file_content afterwards.

fs.writeFileSync(path.join(datingDir, 'DatingHome.tsx'), datingHome, 'utf8');
console.log('Fixed DatingHome UI styles');
