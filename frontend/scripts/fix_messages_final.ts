#!/usr/bin/env node
/**
 * Final fix for messages.ts
 * - Remove duplicate activateToast/deactivateToast in EN page blocks (adminInternshipList, studentInternshipList, teacherInternshipList, specialtiesList)
 * - Add missing keys to EN specialtyRequests page block
 * - Add missing keys to FR specialtiesList page block
 * - Add missing keys to AR specialtiesList page block
 * - Fix specialtiesList interface block (remove Arabic values, add proper TypeScript types)
 * - Ensure proper quotes ( « » ) in confirm strings
 */
import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/app/core/i18n/messages.ts');
const content = fs.readFileSync(file, 'utf8');
let lines = content.split('\r\n');

/**
 * Find a block by key (e.g. 'adminInternshipList: {') and return start/end indices (1-based)
 * But only search within the specified range (line numbers are 1-based in the function signature)
 */
function findBlock(lines: string[], key: string, startLine: number, endLine: number): { start: number; end: number } | null {
  // Convert to 0-based index
  const startIdx = startLine - 1;
  for (let i = startIdx; i < endLine; i++) {
    if (lines[i].includes(key + ': {')) {
      let depth = 0;
      for (let j = i; j < lines.length; j++) {
        const t = lines[j].trim();
        depth += (t.match(/{/g) || []).length;
        depth -= (t.match(/}/g) || []).length;
        if (depth === 0 && j > i) {
          return { start: i + 1, end: j + 1 }; // 1-based
        }
      }
    }
  }
  return null;
}

/**
 * Replace lines in a range with new content (1-based indices)
 */
function replaceRange(lines: string[], start: number, end: number, newLines: string[]): string[] {
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...newLines, ...after];
}

/**
 * Remove duplicate activateToast/deactivateToast lines from a block
 * and ensure confirmActivate/confirmDeactivate are present
 */
function ensureEnPageBlock(blockLines: string[], pageTitle: string): string[] {
  const result = [...blockLines];
  
  // Find noMatch line
  const noMatchIdx = result.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return result;
  
  // Remove any existing activateToast/deactivateToast/confirmActivate/confirmDeactivate lines
  const filtered = result.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  // Insert after noMatch line
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast:',
    '          deactivateToast:',
    '          confirmActivate:',
    '          confirmDeactivate:'
  ];
  const values = {
    'adminInternshipList': [
      'Specialty activated.',
      'Specialty deactivated.',
      'Confirm activation of specialty « {name} »?',
      'Confirm deactivation of specialty « {name} »?'
    ],
    'studentInternshipList': [
      'Specialty activated.',
      'Specialty deactivated.',
      'Confirm activation of specialty « {name} »?',
      'Confirm deactivation of specialty « {name} »?'
    ],
    'teacherInternshipList': [
      'Specialty activated.',
      'Specialty deactivated.',
      'Confirm activation of specialty « {name} »?',
      'Confirm deactivation of specialty « {name} »?'
    ],
    'specialtiesList': [
      'Specialty activated.',
      'Specialty deactivated.',
      'Confirm activation of specialty « {name} »?',
      'Confirm deactivation of specialty « {name} »?'
    ]
  }[pageTitle];
  
  if (values) {
    for (let i = 0; i < 4; i++) {
      filtered.splice(insertIdx + i, 0, `            ${insertLines[i]}: '${values[i]}';`);
    }
  }
  return filtered;
}

/**
 * Add missing specialtiesList keys to EN specialtyRequests page block
 */
function ensureEnSpecialtyRequestsBlock(blockLines: string[]): string[] {
  const result = [...blockLines];
  const noMatchIdx = result.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return result;
  
  // Remove any existing keys
  const filtered = result.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast:',
    '          deactivateToast:',
    '          confirmActivate:',
    '          confirmDeactivate:'
  ];
  const values = [
    'Specialty activated.',
    'Specialty deactivated.',
    'Confirm activation of specialty « {name} »?',
    'Confirm deactivation of specialty « {name} »?'
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, `            ${insertLines[i]}: '${values[i]}';`);
  }
  return filtered;
}

/**
 * Add missing specialtiesList keys to FR specialtiesList page block
 */
function ensureFrSpecialtiesListBlock(blockLines: string[]): string[] {
  const result = [...blockLines];
  const noMatchIdx = result.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return result;
  
  // Remove any existing keys
  const filtered = result.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast:',
    '          deactivateToast:',
    '          confirmActivate:',
    '          confirmDeactivate:'
  ];
  const values = [
    'Spécialité activée.',
    'Spécialité désactivée.',
    'Confirmer l\'activation de la spécialité « {name} » ?',
    'Confirmer la désactivation de la spécialité « {name} » ?'
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, `            ${insertLines[i]}: '${values[i]}';`);
  }
  return filtered;
}

/**
 * Add missing specialtiesList keys to AR specialtiesList page block
 */
function ensureArSpecialtiesListBlock(blockLines: string[]): string[] {
  const result = [...blockLines];
  const noMatchIdx = result.findIndex(l => l.includes('noMatch:'));
  if (noMatchIdx === -1) return result;
  
  // Remove any existing keys
  const filtered = result.filter(l => !(
    l.includes('activateToast:') ||
    l.includes('deactivateToast:') ||
    l.includes('confirmActivate:') ||
    l.includes('confirmDeactivate:')
  ));
  
  const insertIdx = filtered.indexOf(filtered[noMatchIdx]) + 1;
  const insertLines = [
    '          activateToast:',
    '          deactivateToast:',
    '          confirmActivate:',
    '          confirmDeactivate:'
  ];
  const arabicValues = [
    'تم تفعيل التخصص.',
    'تم إلغاء تفعيل التخصص.',
    'تأكيد تفعيل التخصص « {name} »؟',
    'تأكيد إلغاء تفعيل التخصص « {name} »؟'
  ];
  
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, `            ${insertLines[i]}: '${arabicValues[i]}';`);
  }
  return filtered;
}

/**
 * Fix specialtiesList interface block (remove Arabic values, add proper TS types)
 */
function ensureSpecialtiesListInterface(blockLines: string[]): string[] {
  const result = [...blockLines];
  const noMatchIdx = result.findIndex(l => l === '     noMatch: string;');
  if (noMatchIdx === -1) return result;
  
  // Remove any existing keys
  const filtered = result.filter(l => !(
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
  return filtered;
}

// Process EN page blocks
const enPageBlocks = ['adminInternshipList', 'studentInternshipList', 'teacherInternshipList', 'specialtiesList'];
for (const block of enPageBlocks) {
  const range = findBlock(lines, block, 1757, 2649); // EN block boundaries
  if (range) {
    const blockLines = lines.slice(range.start - 1, range.end);
    const fixed = ensureEnPageBlock(blockLines, block);
    lines = replaceRange(lines, range.start, range.end, fixed);
  }
}

// Process EN specialtyRequests (missing keys)
const enSpecReqRange = findBlock(lines, 'specialtyRequests', 1757, 2649);
if (enSpecReqRange) {
  const blockLines = lines.slice(enSpecReqRange.start - 1, enSpecReqRange.end);
  const fixed = ensureEnSpecialtyRequestsBlock(blockLines);
  lines = replaceRange(lines, enSpecReqRange.start, enSpecReqRange.end, fixed);
}

// Process FR specialtiesList
const frStart = 889; // fr: {
let frEnd = -1;
let depth = 0;
for (let i = frStart; i < lines.length; i++) {
  const t = lines[i].trim();
  depth += (t.match(/{/g) || []).length;
  depth -= (t.match(/}/g) || []).length;
  if (depth === 0 && i > frStart) {
    frEnd = i;
    break;
  }
}
const frSpecRange = findBlock(lines, 'specialtiesList', frStart + 1, frEnd + 1);
if (frSpecRange) {
  const blockLines = lines.slice(frSpecRange.start - 1, frSpecRange.end);
  const fixed = ensureFrSpecialtiesListBlock(blockLines);
  lines = replaceRange(lines, frSpecRange.start, frSpecRange.end, fixed);
}

// Process AR specialtiesList
const arStart = 2635; // ar: {
let arEnd = -1;
depth = 0;
for (let i = arStart; i < lines.length; i++) {
  const t = lines[i].trim();
  depth += (t.match(/{/g) || []).length;
  depth -= (t.match(/}/g) || []).length;
  if (depth === 0 && i > arStart) {
    arEnd = i;
    break;
  }
}
const arSpecRange = findBlock(lines, 'specialtiesList', arStart + 1, arEnd + 1);
if (arSpecRange) {
  const blockLines = lines.slice(arSpecRange.start - 1, arSpecRange.end);
  const fixed = ensureArSpecialtiesListBlock(blockLines);
  lines = replaceRange(lines, arSpecRange.start, arSpecRange.end, fixed);
}

// Process specialtiesList interface block (in PageMsgs)
const pageMsgsStart = 539; // interface PageMsgs {
let pageMsgsEnd = -1;
depth = 0;
for (let i = pageMsgsStart; i < lines.length; i++) {
  const t = lines[i].trim();
  depth += (t.match(/{/g) || []).length;
  depth -= (t.match(/}/g) || []).length;
  if (depth === 0 && i > pageMsgsStart) {
    pageMsgsEnd = i;
    break;
  }
}
const ifaceRange = findBlock(lines, 'specialtiesList', pageMsgsStart + 1, pageMsgsEnd + 1);
if (ifaceRange) {
  const ifaceLines = lines.slice(ifaceRange.start - 1, ifaceRange.end);
  const fixed = ensureSpecialtiesListInterface(ifaceLines);
  lines = replaceRange(lines, ifaceRange.start, ifaceRange.end, fixed);
}

// Write back
fs.writeFileSync(file, lines.join('\r\n'), 'utf8');
console.log('Fixed messages.ts (final pass)');