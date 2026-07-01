const fs = require('fs');
const path = require('path');

const datingDir = path.join(__dirname, 'src', 'pages', 'dating', 'components');

const files = fs.readdirSync(datingDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(datingDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // 1. Strip all dark: classes
  content = content.replace(/dark:[a-zA-Z0-9\-\/\[\]#]+/g, '');

  // 2. Fix backgrounds
  content = content.replace(/bg-slate-900\/[0-9]+/g, 'bg-surface shadow-sm');
  content = content.replace(/bg-slate-800\/[0-9]+/g, 'bg-canvas');
  content = content.replace(/bg-slate-900/g, 'bg-surface shadow-sm');
  content = content.replace(/bg-slate-800/g, 'bg-canvas');
  content = content.replace(/bg-slate-50/g, 'bg-canvas');
  content = content.replace(/bg-slate-100/g, 'bg-canvas');

  // 3. Fix borders
  content = content.replace(/border-slate-800\/[0-9]+/g, 'border-surface-dim');
  content = content.replace(/border-slate-700\/[0-9]+/g, 'border-surface-dim');
  content = content.replace(/border-slate-800/g, 'border-surface-dim');
  content = content.replace(/border-slate-700/g, 'border-surface-dim');
  content = content.replace(/border-slate-200/g, 'border-surface-dim');
  content = content.replace(/border-slate-300/g, 'border-surface-dim');
  
  // 4. Fix texts
  content = content.replace(/text-slate-100/g, 'text-text-primary');
  content = content.replace(/text-slate-200/g, 'text-text-primary');
  content = content.replace(/text-slate-300/g, 'text-text-secondary');
  content = content.replace(/text-slate-400/g, 'text-text-secondary');
  content = content.replace(/text-slate-500/g, 'text-text-secondary');
  content = content.replace(/text-slate-600/g, 'text-text-secondary');
  content = content.replace(/text-slate-700/g, 'text-text-primary');
  content = content.replace(/text-slate-800/g, 'text-text-primary');
  content = content.replace(/text-slate-900/g, 'text-text-primary');

  // Fix SafetyCenterModal specific colors
  content = content.replace(/text-red-500/g, 'text-red-600');
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
}
console.log('Done!');
