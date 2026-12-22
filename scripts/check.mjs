#!/usr/bin/env node
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

let errors = 0;

function walkJs(dir) {
  let count = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { count += walkJs(p); continue; }
    if (!/\.(m?js)$/.test(name) || name === 'dogdata.js') continue;
    count++;
    const r = spawnSync(process.execPath, ['--check', p], { encoding: 'utf8' });
    if (r.status !== 0) {
      errors++;
      console.error(`SYNTAX ERROR: ${p}\n${r.stderr.trim()}`);
    }
  }
  return count;
}

const checked = walkJs('src') + walkJs('scripts');

// Ensure PNG texture keys stay unique across auto-bundled folders
const dirs = [
  'assets/images/buildings',
  'assets/images/props',
  'assets/images/npcs',
  'assets/images/animals',
  'assets/images/tilesets',
  'assets/ui/icons',
];
const keys = new Map();
function walkPng(dir) {
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) { walkPng(full); continue; }
    if (!/\.(png|webp|jpg)$/.test(entry.name)) continue;
    const k = entry.name.replace(/\.(png|webp|jpg)$/, '');
    const arr = keys.get(k) || [];
    arr.push(full);
    keys.set(k, arr);
  }
}
for (const d of dirs) walkPng(d);
let dups = 0;
for (const [k, paths] of keys) {
  if (paths.length > 1) {
    dups++;
    errors++;
    console.error(`DUPLICATE ASSET KEY "${k}": ${paths.join(', ')}`);
  }
}

console.log(`check: ${checked} JS/MJS files ok, ${keys.size} PNG keys (${dups} duplicates)`);
if (errors > 0) process.exit(1);
