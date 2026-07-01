const fs = require('fs');
const path = require('path');

const datingDir = path.join(__dirname, 'src', 'pages', 'dating');

// --- MatchScreen.tsx ---
let match = fs.readFileSync(path.join(datingDir, 'components', 'MatchScreen.tsx'), 'utf8');

match = match.replace(/dark:[a-zA-Z0-9\-\/\[\]#]+/g, ''); // strip dark classes

match = match.replace(/bg-surface-dim/g, 'bg-canvas shadow-sm');
match = match.replace(/text-slate-800/g, 'text-text-primary');
match = match.replace(/text-slate-500/g, 'text-text-secondary');
match = match.replace(/bg-white/g, 'bg-surface');
match = match.replace(/border-slate-200/g, 'border-surface-dim');
match = match.replace(/text-slate-900/g, 'text-text-primary');
match = match.replace(/text-slate-400/g, 'text-text-secondary');
match = match.replace(/bg-emerald-100/g, 'bg-emerald-50');

fs.writeFileSync(path.join(datingDir, 'components', 'MatchScreen.tsx'), match, 'utf8');
console.log('Fixed MatchScreen.tsx');


// --- MysteryChallengeScreen.tsx ---
let mystery = fs.readFileSync(path.join(datingDir, 'components', 'MysteryChallengeScreen.tsx'), 'utf8');

// The category grid cards
mystery = mystery.replace('bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-canvas/50', 'bg-surface border-surface-dim hover:border-[#064E3B] hover:shadow-md');
mystery = mystery.replace('bg-canvas text-emerald-400', 'bg-[#064E3B]/10 text-[#064E3B]');

// Bottom action box
mystery = mystery.replace('bg-emerald-950/80 border border-emerald-800/60 text-emerald-300', 'bg-[#064E3B] border border-[#064E3B]/20 text-emerald-100');
mystery = mystery.replace('<p className="text-slate-300 text-sm max-w-md mx-auto">', '<p className="text-text-secondary text-sm max-w-md mx-auto">');

// Adjust Filters button
mystery = mystery.replace('bg-canvas/80 hover:bg-slate-700 text-emerald-400 px-3 py-1.5 rounded-lg border border-slate-700', 'bg-surface hover:bg-canvas text-[#064E3B] px-3 py-1.5 rounded-lg border border-surface-dim shadow-sm');

// Headings inside the tabs
mystery = mystery.replace('<h3 className="text-lg font-bold text-slate-100">', '<h3 className="text-lg font-bold text-text-primary">');
mystery = mystery.replace('<h3 className="text-lg font-bold text-slate-100">', '<h3 className="text-lg font-bold text-text-primary">');

// Sliders / Filters
mystery = mystery.replace('<div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">', '<div className="flex justify-between text-xs font-medium text-text-primary mb-1.5">');
mystery = mystery.replace('<span className="text-emerald-400 font-bold">', '<span className="text-[#064E3B] font-bold">');
mystery = mystery.replace('<span className="text-emerald-400 font-bold">', '<span className="text-[#064E3B] font-bold">');

// Invitations empty state
mystery = mystery.replace('text-slate-600', 'text-text-secondary opacity-50');
mystery = mystery.replace('text-slate-300 font-semibold', 'text-text-primary font-bold');
mystery = mystery.replace('text-slate-500 text-xs max-w-sm mx-auto', 'text-text-secondary text-xs max-w-sm mx-auto');

fs.writeFileSync(path.join(datingDir, 'components', 'MysteryChallengeScreen.tsx'), mystery, 'utf8');
console.log('Fixed MysteryChallengeScreen.tsx');
