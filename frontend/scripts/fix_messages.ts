#!/usr/bin/env node
/**
 * Surgical fix for corrupted messages.ts
 * - removes stray 5-space 'string;' lines from interface blocks
 * - removes stray 5-space 'string;' lines from locale data blocks
 * - fixes broken UTF-8 in FR/EN data clusters
 * - adds missing keys to FR/EN/AR specialtiesList data blocks
 * - adds missing keys to specialtiesList interface block
 */
import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/app/core/i18n/messages.ts');
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\r\n');

/**
 * Remove lines at given 1-based indices (inclusive).
 * We'll build a new array and skip those lines.
 */
function removeLines(indices: number[]) {
  const set = new Set(indices.map(i => i - 1)); // 0-based
  return lines.filter((_, i) => !set.has(i));
}

/**
 * The 52 stray 5-space lines (interface + data) to remove:
 * Interface clusters (9 * 4 = 36):
 *   104-107, 161-164, 228-231, 345-348, 453-456, 484-487, 536-539, 595-598, 650-653
 * Data clusters (8 * 2 = 16):
 *   1012-1013, 1071-1072, 1140-1141, 1494-1495, 1905-1906, 1964-1965, 2033-2034, 2387-2388
 */
const strayLines = [
  104,105,106,107, 161,162,163,164, 228,229,230,231, 345,346,347,348,
  453,454,455,456, 484,485,486,487, 536,537,538,539, 595,596,597,598, 650,651,652,653,
  1012,1013, 1071,1072, 1140,1141, 1494,1495, 1905,1906, 1964,1965, 2033,2034, 2387,2388
];

let newLines = removeLines(strayLines);

// Helper to find line index (1-based) by text (exact match)
function findLineIndex(text: string, start = 0): number {
  for (let i = start; i < newLines.length; i++) {
    if (newLines[i] === text) return i + 1;
  }
  return -1;
}

/**
 * Insert a line after a given 1-based index.
 * Returns new array.
 */
function insertAfter(lines: string[], afterLine: number, line: string): string[] {
  const before = lines.slice(0, afterLine);
  const after = lines.slice(afterLine);
  return [...before, line, ...after];
}

// 1. Fix FR clusters: replace 4 broken lines with clean ones
// FR clusters at (now shifted indices after removals)
// We'll find them by searching for the unique start of each cluster
const frClusters = [
  '         activateToast:',
  '         deactivateToast:',
  '         confirmActivate:',
  '         confirmDeactivate:'
];

// FR cluster patterns at L1008, 1067, 1136, 1490 (original)
// Let's find by scanning for 'activateToast: ' (with broken chars)
// Actually safer: replace lines that start with '         activateToast: ' and the next 3 lines
function fixFrCluster(lines: string[], startLine: number) {
  const result = [...lines];
  // The 4 lines are consecutive
  result[startLine - 1] = `         activateToast: 'Spécialité activée.';`;
  result[startLine]     = `         deactivateToast: 'Spécialité désactivée.';`;
  result[startLine + 1] = `         confirmActivate: 'Confirmer l'activation de la spécialité « {name} » ?',`;
  result[startLine + 2] = `         confirmDeactivate: 'Confirmer la désactivation de la spécialité « {name} » ?',`;
  return result;
}

// We need to find the FR clusters in the current line set
let current = newLines;
let pos = 0;
while (pos < current.length) {
  const line = current[pos];
  if (line.startsWith('         activateToast:') && line.includes('Sp�cialit�')) {
    current = fixFrCluster(current, pos + 1);
    pos += 4;
  } else {
    pos++;
  }
}

// 2. Fix EN clusters: add missing activateToast/deactivateToast and fix broken confirm*
// EN clusters at original L1903, 1962, 2031, 2385 (each cluster has 2 confirm lines only)
// We'll find by searching for 'confirmActivate: ' with broken chars
function fixEnCluster(lines: string[], startLine: number) {
  const result = [...lines];
  // Insert activateToast and deactivateToast before confirmActivate
  result.splice(startLine - 1, 0,
    `         activateToast: 'Specialty activated.';`,
    `         deactivateToast: 'Specialty deactivated.';`
  );
  // Update the 2 confirm lines (now at startLine+2, startLine+3)
  result[startLine + 1] = `         confirmActivate: 'Confirm activation of specialty « {name} »?',`;
  result[startLine + 2] = `         confirmDeactivate: 'Confirm deactivation of specialty « {name} »?',`;
  return result;
}

pos = 0;
while (pos < current.length) {
  const line = current[pos];
  if (line.startsWith('         confirmActivate:') && line.includes('specialty �')) {
    current = fixEnCluster(current, pos + 1);
    pos += 6; // 2 new + 2 existing
  } else {
    pos++;
  }
}

// 3. Add missing keys to AR specialtiesList block (original L3233-3259)
// Find AR specialtiesList block
function addArSpecialtiesList(lines: string[]) {
  const result = [...lines];
  const blockStart = result.findIndex(l => l.includes('specialtiesList: {'));
  if (blockStart === -1) return result;
  
  // Find the noMatch line (last before closing brace)
  let noMatchIdx = -1;
  for (let i = blockStart; i < result.length; i++) {
    if (result[i].includes('noMatch:')) noMatchIdx = i;
    if (result[i].trim() === '},') break;
  }
  if (noMatchIdx === -1) return result;
  
  // Insert after noMatch line
  result.splice(noMatchIdx + 1, 0,
    `         activateToast: 'تم تفعيل التخصص.';`,
    `         deactivateToast: 'تم إلغاء تفعيل التخصص.';`,
    `         confirmActivate: 'تأكيد تفعيل التخصص « {name} »؟',`,
    `         confirmDeactivate: 'تأكيد إلغاء تفعيل التخصص « {name} »؟'`
  );
  return result;
}

current = addArSpecialtiesList(current);

// 4. Add missing keys to specialtiesList interface block (original L569-599)
// Find specialtiesList interface block
function addSpecialtiesListInterface(lines: string[]) {
  const result = [...lines];
  const blockStart = result.findIndex(l => l === '  specialtiesList: {');
  if (blockStart === -1) return result;
  
  // Find the noMatch line
  let noMatchIdx = -1;
  for (let i = blockStart; i < result.length; i++) {
    if (result[i] === '     noMatch: string;') noMatchIdx = i;
    if (result[i].trim() === '  };') break;
  }
  if (noMatchIdx === -1) return result;
  
  // Insert after noMatch line at 6-space indent
  result.splice(noMatchIdx + 1, 0,
    '     activateToast: string;',
    '     deactivateToast: string;',
    '     confirmActivate: string;',
    '     confirmDeactivate: string;'
  );
  return result;
}

current = addSpecialtiesListInterface(current);

// Write back
fs.writeFileSync(file, current.join('\r\n'), 'utf8');
console.log('Fixed messages.ts');