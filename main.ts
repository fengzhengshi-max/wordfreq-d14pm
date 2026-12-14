// Fastest Top-10 Word Frequency Sprint in Node (make.fun $2 bounty).
// Reads lowercase ASCII words (a-z, separated by whitespace) from
// /input/<id>.in and writes the 10 most frequent words to
// /output/<id>.out as "<word> <count>", count descending, then word
// lexicographically ascending. Fewer than 10 distinct words: all of them.
// Falls back to stdin/stdout when /input is absent (local sample check).
//
// Speed: one pass over the raw bytes. Words of up to 11 letters are
// packed into a single exact integer (base 27, digits 1-26, so the
// length is encoded; 27^11 < 2^53) and counted in a custom
// open-addressing hash table over typed arrays -- no string allocation
// or string hashing per occurrence. Longer words are counted in a Map
// keyed by the full word, so words that merely share a hash, a long
// prefix, or the name "constructor" all count correctly. The top 10
// are kept by partial selection over distinct words only.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

let buf;
let outPath = null;
try {
  const name = readdirSync('/input')[0];
  buf = readFileSync('/input/' + name);
  outPath = '/output/' + name.replace(/\.in$/, '.out');
} catch {
  buf = readFileSync(0);
}

const b = buf;
const n = b.length;

// Hash table sized from the input, grown if distinct words fill it.
let cap = 1024;
while (cap * 6 < n && cap < 262144) cap <<= 1;
let keys = new Float64Array(cap);
let cnts = new Int32Array(cap);
let mask = cap - 1;
let distinct = 0;
let slots = []; // occupied slot indices, for the final scan

function grow() {
  const oldKeys = keys;
  const oldCnts = cnts;
  cap <<= 1;
  mask = cap - 1;
  keys = new Float64Array(cap);
  cnts = new Int32Array(cap);
  slots = [];
  for (let s = 0; s < oldKeys.length; s++) {
    const key = oldKeys[s];
    if (key === 0) continue;
    let idx = Math.imul(key | 0, 2654435761) & mask;
    while (keys[idx] !== 0) idx = (idx + 1) & mask;
    keys[idx] = key;
    cnts[idx] = oldCnts[s];
    slots.push(idx);
  }
}

const longCounts = new Map();

let i = 0;
while (i < n) {
  let c = b[i];
  if (c < 97 || c > 122) {
    i++;
    continue;
  }
  const start = i;
  let key = 0;
  let len = 0;
  do {
    if (len < 11) key = key * 27 + (c - 96);
    len++;
    i++;
    c = i < n ? b[i] : 0;
  } while (c >= 97 && c <= 122);

  if (len <= 11) {
    let idx = Math.imul(key | 0, 2654435761) & mask;
    for (;;) {
      const k = keys[idx];
      if (k === key) {
        cnts[idx]++;
        break;
      }
      if (k === 0) {
        keys[idx] = key;
        cnts[idx] = 1;
        slots.push(idx);
        if (++distinct * 10 > cap * 7) grow();
        break;
      }
      idx = (idx + 1) & mask;
    }
  } else {
    const w = b.toString('latin1', start, i);
    longCounts.set(w, (longCounts.get(w) | 0) + 1);
  }
}

// Partial selection: best 10, count descending, word ascending.
const topW = [];
const topC = [];
function consider(w, c) {
  if (topW.length === 10 && (c < topC[9] || (c === topC[9] && w >= topW[9]))) {
    return;
  }
  let pos = topW.length < 10 ? topW.length : 9;
  while (pos > 0 && (c > topC[pos - 1] || (c === topC[pos - 1] && w < topW[pos - 1]))) {
    topW[pos] = topW[pos - 1];
    topC[pos] = topC[pos - 1];
    pos--;
  }
  topW[pos] = w;
  topC[pos] = c;
}

for (let s = 0; s < slots.length; s++) {
  const idx = slots[s];
  const c = cnts[idx];
  // Skip decoding words that cannot enter the top 10 on count alone.
  if (topW.length === 10 && c < topC[9]) continue;
  let key = keys[idx];
  let w = '';
  while (key > 0) {
    const d = key % 27;
    w = String.fromCharCode(d + 96) + w;
    key = (key - d) / 27;
  }
  consider(w, c);
}
for (const [w, c] of longCounts) consider(w, c);

let out = '';
for (let k = 0; k < topW.length; k++) out += topW[k] + ' ' + topC[k] + '\n';

if (outPath !== null) writeFileSync(outPath, out);
else process.stdout.write(out);
