const fs = require('fs');
const path = require('path');

const datingDir = path.join(__dirname, 'src', 'pages', 'dating');

// --- FiltersModal.tsx ---
let filterFile = path.join(datingDir, 'components', 'FiltersModal.tsx');
let filter = fs.readFileSync(filterFile, 'utf8');

// Strip all dark classes
filter = filter.replace(/dark:[a-zA-Z0-9\-\/\[\]#]+/g, '');

// Fix modal background
filter = filter.replace('bg-white  rounded-3xl shadow-2xl border border-slate-200 ', 'bg-surface rounded-3xl shadow-elevation-3 border border-surface-dim');

// Fix headers
filter = filter.replace('border-slate-200 ', 'border-surface-dim');
filter = filter.replace('text-slate-800 ', 'text-text-primary');
filter = filter.replace('text-slate-500', 'text-text-secondary');

// Form text
filter = filter.replace(/text-slate-700 /g, 'text-text-primary');
filter = filter.replace(/bg-slate-50 /g, 'bg-canvas');
filter = filter.replace(/border-slate-200 /g, 'border-surface-dim');
filter = filter.replace(/text-slate-600/g, 'text-text-secondary');
filter = filter.replace(/bg-slate-100/g, 'bg-canvas shadow-sm');
filter = filter.replace(/hover:bg-slate-200/g, 'hover:bg-surface border border-surface-dim');

fs.writeFileSync(filterFile, filter, 'utf8');
console.log('Fixed FiltersModal.tsx');
