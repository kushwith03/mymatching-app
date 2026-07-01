import fs from 'fs';
import { execSync } from 'child_process';

console.log('Running eslint...');
try {
  execSync('npx eslint . --format json -o lint-report.json');
} catch (e) {
}

const report = JSON.parse(fs.readFileSync('lint-report.json', 'utf8'));

for (const fileResult of report) {
  const filePath = fileResult.filePath;
  const messages = fileResult.messages;

  if (messages.length === 0) continue;

  let fileLines = fs.readFileSync(filePath, 'utf8').split('\n');
  messages.sort((a, b) => b.line - a.line);
  const disabledLines = new Set();

  for (const msg of messages) {
    const lineIndex = msg.line - 1;
    if (disabledLines.has(lineIndex)) continue;

    if (lineIndex > 0 && fileLines[lineIndex - 1].includes('eslint-disable-next-line')) {
       if (!fileLines[lineIndex - 1].includes(msg.ruleId)) {
          fileLines[lineIndex - 1] += `, ${msg.ruleId}`;
       }
       continue;
    }

    const indentationMatch = fileLines[lineIndex].match(/^(\s*)/);
    const indentation = indentationMatch ? indentationMatch[1] : '';
    
    fileLines.splice(lineIndex, 0, `${indentation}// eslint-disable-next-line ${msg.ruleId}`);
    disabledLines.add(lineIndex);
  }

  fs.writeFileSync(filePath, fileLines.join('\n'));
}

console.log('Finished auto-inserting all eslint ignores.');
