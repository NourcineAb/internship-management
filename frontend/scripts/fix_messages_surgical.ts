#!/usr/bin/env node
/**
 * Surgical fix for messages.ts - exact line ranges
 * Fixes:
 * 1. EN page blocks: fix double colons and indentation
 * 2. EN specialtyRequests: add missing keys
 * 3. FR specialtiesList: add missing keys
 * 4. AR specialtiesList: add missing keys
 * 5. Interface block: fix Arabic values -> TS types
 */
import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/app/core/i18n/messages.ts');
const content = fs.readFileSync(file, 'utf8');
let lines = content.split('\r\n');

console.log('Total lines:', lines.length);

// 1. Fix EN page blocks (adminInternshipList, studentInternshipList, teacherInternshipList, specialtiesList)
// These have double colons and wrong indentation
function fixEnPageBlock(lines: string[], start: number, end: number): string[] {
  const result = [...lines];
  const blockLines = lines.slice(start - 1, end);
  const fixed = blockLines.map(line => {
    // Fix double colons
    let fixedLine = line.replace(/::/g, ':');
    // Fix indentation - should be 10 spaces (or 12) for keys inside the block
    if (fixedLine.includes('activateToast:') || 
        fixedLine.includes('deactivateToast:') || 
        fixedLine.includes('confirmActivate:') || 
        fixedLine.includes('confirmDeactivate:')) {
      // Ensure exactly 10 spaces
      if (!fixedLine.startsWith('          ')) {
        fixedLine = '          ' + fixedLine.trimStart();
      }
    }
    return fixedLine;
  });
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...fixed, ...after];
}

// 2. Add missing keys to EN specialtyRequests
function addEnSpecialtyRequestsKeys(lines: string[], start: number, end: number): string[] {
  const result = [...lines];
  const blockLines = lines.slice(start - 1, end);
  const noMatchIdx = blockLines.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return lines;
  
  // Remove any existing keys
  const filtered = blockLines.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast: \'Specialty activated.\',',
    '          deactivateToast: \'Specialty deactivated.\',',
    '          confirmActivate: \'Confirm activation of specialty « {name} »?\',',
    '          confirmDeactivate: \'Confirm deactivation of specialty « {name} »?\','
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, insertLines[i]);
  }
  
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...filtered, ...after];
}

// 3. Add missing keys to FR specialtiesList
function addFrSpecialtiesListKeys(lines: string[], start: number, end: number): string[] {
  const result = [...lines];
  const blockLines = lines.slice(start - 1, end);
  const noMatchIdx = blockLines.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return lines;
  
  // Remove any existing keys
  const filtered = blockLines.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast: \'Spécialité activée.\',',
    '          deactivateToast: \'Spécialité désactivée.\',',
    '          confirmActivate: \'Confirmer l\'activation de la spécialité « {name} » ?\',',
    '          confirmDeactivate: \'Confirmer la désactivation de la spécialité « {name} » ?\','
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, insertLines[i]);
  }
  
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...filtered, ...after];
}

// 4. Add missing keys to AR specialtiesList
function addArSpecialtiesListKeys(lines: string[], start: number, end: number): string[] {
  const result = [...lines];
  const blockLines = lines.slice(start - 1, end);
  const noMatchIdx = blockLines.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return lines;
  
  // Remove any existing keys
  const filtered = blockLines.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast: \'تم تفعيل التخصص.\',',
    '          deactivateToast: \'تم إلغاء تفعيل التخصص.\',',
    '          confirmActivate: \'تأكيد تفعيل التخصص « {name} »؟\',',
    '          confirmDeactivate: \'تأكيد إلغاء تفعيل التخصص « {name} »؟\','
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, insertLines[i]);
  }
  
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...filtered, ...after];
}

// 5. Fix interface block (specialtiesList in PageMsgs)
function fixInterfaceBlock(lines: string[], start: number, end: number): string[] {
  const result = [...lines];
  const blockLines = lines.slice(start - 1, end);
  const noMatchIdx = blockLines.findIndex(l => l === '     noMatch: string;');
  if (noMatchIdx === -1) return lines;
  
  // Remove any existing keys
  const filtered = blockLines.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '     activateToast: string;',
    '     deactivateToast: string;',
    '     confirmActivate: string;',
    '     confirmDeactivate: string;'
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, insertLines[i]);
  }
  
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...filtered, ...after];
}

// Apply fixes
console.log('Applying fixes...');

// 1. Fix EN page blocks - known ranges from inspection
lines = fixEnPageBlock(lines, 1865, 1881);   // adminInternshipList
lines = fixEnPageBlock(lines, 1923, 1938);   // studentInternshipList
lines = fixEnPageBlock(lines, 1993, 2005);   // teacherInternshipList
lines = fixEnPageBlock(lines, 2334, 2356);   // specialtiesList

// 2. Add missing keys to EN specialtyRequests
lines = addEnSpecialtyRequestsKeys(lines, 2389, 2413);

// 3. Add missing keys to FR specialtiesList (find the exact block)
// FR specialtiesList is around line 894-925 (based on earlier output)
const frSpecStart = 894;  // specialtiesList: {
const frSpecEnd = 925;    // closing brace
lines = addFrSpecialtiesListKeys(lines, frSpecStart, frSpecEnd);

// 4. Add missing keys to AR specialtiesList (find the exact block)
// AR specialtiesList is around line 3209-3234
const arSpecStart = 3209;  // specialtiesList: {
const arSpecEnd = 3234;    // closing brace
lines = addArSpecialtiesListKeys(lines, arSpecStart, arSpecEnd);

// 5. Fix interface block (specialtiesList in PageMsgs)
// Interface block is around line 553-583
const ifaceStart = 553;  // specialtiesList: {
const ifaceEnd = 583;    // closing brace
lines = fixInterfaceBlock(lines, ifaceStart, ifaceEnd);

// Write back
fs.writeFileSync(file, lines.join('\r\n'), 'utf8');
console.log('Fixed messages.ts (surgical pass)');