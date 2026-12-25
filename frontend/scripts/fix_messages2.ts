#!/usr/bin/env node
/**
 * Second pass fix for messages.ts
 * - Remove duplicate activateToast/deactivateToast in EN page blocks (adminInternshipList, studentInternshipList, teacherInternshipList, specialtiesList)
 * - Add missing keys to EN specialtyRequests page block
 * - Add missing keys to AR specialtiesList page block
 * - Add missing keys to specialtiesList interface block
 * - Ensure proper quotes ( « » ) in confirm strings
 */
import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/app/core/i18n/messages.ts');
const content = fs.readFileSync(file, 'utf8');
let lines = content.split('\r\n');

/**
 * Find a block by key (e.g. 'adminInternshipList: {') and return start/end indices (1-based)
 */
function findBlock(lines: string[], key: string): { start: number; end: number } | null {
  const start = lines.findIndex(l => l.includes(key + ': {'));
  if (start === -1) return null;
  let depth = 0;
  let end = -1;
  for (let i = start; i < lines.length; i++) {
    const t = lines[i].trim();
    depth += (t.match(/\{/g) || []).length;
    depth -= (t.match(/\}/g) || []).length;
    if (depth === 0 && i > start) {
      end = i;
      break;
    }
  }
  return { start: start + 1, end: end + 1 };
}

/**
 * Replace lines in a range with new content
 */
function replaceRange(lines: string[], start: number, end: number, newLines: string[]): string[] {
  const before = lines.slice(0, start - 1);
  const after = lines.slice(end);
  return [...before, ...newLines, ...after];
}

/**
 * Ensure a block has the 4 specialtiesList keys (activateToast, deactivateToast, confirmActivate, confirmDeactivate)
 * in the correct order (after noMatch, before closing brace).
 * Also removes duplicates of activateToast/deactivateToast.
 */
function ensureSpecialtiesListKeys(blockLines: string[], pageTitle: string): string[] {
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
    'adminInternshipList': ['Specialty activated.', 'Specialty deactivated.', 'Confirm activation of specialty « {name} »?', 'Confirm deactivation of specialty « {name} »?'],
    'studentInternshipList': ['Specialty activated.', 'Specialty deactivated.', 'Confirm activation of specialty « {name} »?', 'Confirm deactivation of specialty « {name} »?'],
    'teacherInternshipList': ['Specialty activated.', 'Specialty deactivated.', 'Confirm activation of specialty « {name} »?', 'Confirm deactivation of specialty « {name} »?'],
    'specialtiesList': ['Specialty activated.', 'Specialty deactivated.', 'Confirm activation of specialty « {name} »?', 'Confirm deactivation of specialty « {name} »?'],
    'specialtyRequests': ['Specialty activated.', 'Specialty deactivated.', 'Confirm activation of specialty « {name} »?', 'Confirm deactivation of specialty « {name} »?']
  }[pageTitle];
  if (values) {
    for (let i = 0; i < 4; i++) {
      filtered.splice(insertIdx + i, 0, `            ${insertLines[i]}: '${values[i]}';`);
    }
  }
  return filtered;
}

/**
 * Ensure AR specialtiesList has the 4 keys with Arabic values.
 */
function ensureArSpecialtiesListKeys(blockLines: string[]): string[] {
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
  const arabicValues = [
    'تم تفعيل التخصص.',
    'تم إلغاء تفعيل التخصص.',
    'تأكيد تفعيل التخصص « {name} »؟',
    'تأكيد إلغاء تفعيل التخصص « {name} »؟'
  ];
  const keys = ['activateToast', 'deactivateToast', 'confirmActivate', 'confirmDeactivate'];
  for (let i = 0; i < 4; i++) {
    filtered.splice(insertIdx + i, 0, `            ${keys[i]}: '${arabicValues[i]}';`);
  }
  return filtered;
}

/**
 * Ensure specialtiesList interface block has the 4 keys at 6-space indent after noMatch.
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
const enPageBlocks = ['adminInternshipList', 'studentInternshipList', 'teacherInternshipList', 'specialtiesList', 'specialtyRequests'];
for (const block of enPageBlocks) {
  const range = findBlock(lines, block);
  if (range) {
    const blockLines = lines.slice(range.start - 1, range.end);
    const fixed = ensureSpecialtiesListKeys(blockLines, block);
    lines = replaceRange(lines, range.start, range.end, fixed);
  }
}

// Process AR specialtiesList
const arRange = findBlock(lines, 'specialtiesList');
if (arRange) {
  const arLines = lines.slice(arRange.start - 1, arRange.end);
  const fixed = ensureArSpecialtiesListKeys(arLines);
  lines = replaceRange(lines, arRange.start, arRange.end, fixed);
}

// Process specialtiesList interface block (in PageMsgs)
const ifaceRange = findBlock(lines, 'specialtiesList');
if (ifaceRange) {
  const ifaceLines = lines.slice(ifaceRange.start - 1, ifaceRange.end);
  const fixed = ensureSpecialtiesListInterface(ifaceLines);
  lines = replaceRange(lines, ifaceRange.start, ifaceRange.end, fixed);
}

// Write back
fs.writeFileSync(file, lines.join('\r\n'), 'utf8');
console.log('Fixed messages.ts (pass 2)');