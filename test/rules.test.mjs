// Uji mesin inferensi Forward Chaining. Jalankan: node test/rules.test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { FACTS, RULES, infer } = require('../assets/rules.js');

const cases = [
  ['R1 aktif untuk F1 + F3 (< 700 mdpl)', ['F1', 'F3'], 'R1', 15],
  ['R2 aktif untuk F1 + F4 (700–2.000 mdpl)', ['F1', 'F4'], 'R2', 6],
  ['R3 aktif untuk F2 + F5 + F6 (irigasi rawan banjir)', ['F2', 'F5', 'F6'], 'R3', 1],
  ['tanpa aturan untuk irigasi ≤ 400 mdpl tanpa genangan', ['F2', 'F5'], null, 0],
  ['tanpa aturan untuk irigasi di atas 400 mdpl', ['F2'], null, 0],
  ['tanpa fakta sama sekali', [], null, 0],
];

let passed = 0;

assert.equal(FACTS.length, 6, 'jumlah fakta harus 6');
assert.equal(RULES.length, 3, 'jumlah aturan harus 3');

for (const [name, facts, expectedRule, expectedCount] of cases) {
  const result = infer(facts);
  const code = result.active ? result.active.code : null;
  assert.equal(code, expectedRule, name + ' → aturan tidak sesuai');
  assert.equal(result.active ? result.active.varieties.length : 0, expectedCount, name + ' → jumlah varietas tidak sesuai');
  assert.ok(result.trace.length >= 4, name + ' → jejak penalaran terlalu pendek');
  passed += 1;
}

// Fakta ganda / kode asing harus diabaikan, bukan bikin aturan palsu.
const sanitized = infer(['F1', 'F1', 'F3', 'F9', '']);
assert.equal(sanitized.facts.join(','), 'F1,F3', 'fakta harus unik dan hanya kode yang dikenal');
assert.equal(sanitized.active.code, 'R1');

// Aturan yang kalah tetap tercatat evaluasinya sebagai TIDAK AKTIF.
const evalR2 = sanitized.evaluations.find((e) => e.code === 'R2');
assert.equal(evalR2.satisfied, false);
assert.deepEqual(evalR2.missing, ['F4']);

console.log('OK — ' + passed + ' kasus inferensi + 3 pemeriksaan struktur lolos');
