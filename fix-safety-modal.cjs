const fs = require('fs');
const path = require('path');

const datingDir = path.join(__dirname, 'src', 'pages', 'dating', 'components');
const filePath = path.join(datingDir, 'SafetyCenterModal.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Global modal background
content = content.replace('bg-slate-950 border border-surface-dim rounded-2xl', 'bg-surface shadow-elevation-3 border border-surface-dim rounded-2xl');

// Modal header gradient
content = content.replace('bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-950', 'bg-surface border-b border-surface-dim');
content = content.replace('text-red-400', 'text-red-600');

// Emergency SOS banner
content = content.replace('bg-red-950/40 border border-red-800/60', 'bg-red-50 border border-red-200');
content = content.replace('text-red-300', 'text-red-600');
content = content.replace('text-red-200/80', 'text-red-800');
content = content.replace('bg-red-900/80 border border-red-500 text-white', 'bg-red-100 border border-red-300 text-red-700');

// Trusted contacts section
content = content.replace('text-white flex items-center gap-2', 'text-text-primary flex items-center gap-2');
content = content.replace('text-emerald-400', 'text-[#064E3B]');

// Input fields
content = content.replace(/bg-slate-950 border border-surface-dim rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/g, 'bg-canvas border border-surface-dim rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]');
content = content.replace(/bg-slate-950 border border-surface-dim rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500/g, 'bg-canvas border border-surface-dim rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]');
content = content.replace(/bg-slate-950 border border-surface-dim rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/g, 'bg-canvas border border-surface-dim rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:border-[#064E3B]');

// Save Trusted Contact button
content = content.replace('bg-canvas hover:bg-slate-700 text-text-primary', 'bg-surface hover:bg-canvas border border-surface-dim shadow-sm text-text-primary');

// Block/Report Modals
content = content.replace('bg-emerald-950/50 border border-emerald-800 text-emerald-300', 'bg-emerald-50 border border-emerald-200 text-emerald-800');
content = content.replace('text-red-400', 'text-red-600'); // Might replace already replaced string, but it's okay
content = content.replace('bg-red-950/40 hover:bg-red-950 border border-red-800/50 text-red-200', 'bg-red-50 hover:bg-red-100 border border-red-200 text-red-600');

// Cancel Challenge Modal
content = content.replace('bg-red-950/40 hover:bg-red-950 border border-red-800/50 text-red-200', 'bg-red-50 hover:bg-red-100 border border-red-200 text-red-600');

// Bottom action bar
content = content.replace('bg-surface shadow-sm border-t border-surface-dim', 'bg-canvas border-t border-surface-dim');


fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed SafetyCenterModal.tsx');
