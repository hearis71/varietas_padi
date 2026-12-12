/* Basis pengetahuan sistem pakar pemilihan varietas padi.
   Sumber: Bab IV Tabel 4.1 (fakta) dan Tabel 4.2 (aturan) pada makalah
   "Implementasi Sistem Pakar untuk Pemilihan Varietas Bibit Tanaman Padi
   Menggunakan Metode Forward Chaining".
   Data ini murni data, tanpa DOM, supaya bisa diuji dengan Node. */

const FACTS = [
  { code: 'F1', group: 'Agroekosistem', label: 'Sawah tadah hujan' },
  { code: 'F2', group: 'Agroekosistem', label: 'Sawah irigasi' },
  { code: 'F3', group: 'Ketinggian lahan', label: 'Di bawah 700 mdpl' },
  { code: 'F4', group: 'Ketinggian lahan', label: '700 sampai 2.000 mdpl' },
  { code: 'F5', group: 'Ketinggian lahan', label: 'Sampai 400 mdpl' },
  { code: 'F6', group: 'Kondisi lahan', label: 'Rawan genangan/banjir' },
];

const RULES = [
  {
    code: 'R1',
    premise: ['F1', 'F3'],
    title: 'Sawah tadah hujan di bawah 700 mdpl',
    conclusion:
      'Rekomendasi kelompok varietas sawah tadah hujan untuk lahan di bawah 700 mdpl.',
    varieties: [
      'Inpari 10 Laeya',
      'Inpari 11',
      'Inpari 12',
      'Inpari 13',
      'Inpari 18',
      'Inpari 19',
      'Inpari 20',
      'Inpari 22',
      'Inpari 32 HDB',
      'Inpari 33',
      'Inpari 38',
      'Inpari 39 Tadah Hujan Agritan',
      'Inpari 42 Agritan GSR',
      'Inpari 43 Agritan GSR',
      'Silugonggo',
    ],
  },
  {
    code: 'R2',
    premise: ['F1', 'F4'],
    title: 'Sawah tadah hujan 700–2.000 mdpl',
    conclusion:
      'Rekomendasi kelompok varietas sawah tadah hujan untuk lahan 700–2.000 mdpl.',
    varieties: [
      'Inpari 26',
      'Inpari 27',
      'Inpari 28 Kerinci',
      'Batutegi',
      'Sarinah',
      'Towuti',
    ],
  },
  {
    code: 'R3',
    premise: ['F2', 'F5', 'F6'],
    title: 'Sawah irigasi dataran rendah rawan genangan',
    conclusion:
      'Pertimbangkan varietas Inpari 30 Ciherang Sub1 untuk sawah irigasi dataran rendah (≤ 400 mdpl) yang rawan genangan/banjir sesuai anjuran teknis.',
    varieties: ['Inpari 30 Ciherang Sub1'],
  },
];

const factByCode = (code) => FACTS.find((f) => f.code === code);

/**
 * Forward Chaining sederhana: cocokkan fakta ke premis aturan.
 * Konflik diselesaikan dengan urutan R1 → R2 → R3 dan penalaran berhenti
 * pada aturan aktif pertama (sesuai Tabel 4.6 makalah).
 */
function infer(selectedFacts) {
  const facts = [...new Set(selectedFacts)].filter((c) => factByCode(c));

  const evaluations = RULES.map((rule) => {
    const missing = rule.premise.filter((f) => !facts.includes(f));
    return {
      code: rule.code,
      premise: rule.premise,
      premiseText: rule.premise.join(' AND '),
      satisfied: missing.length === 0,
      missing,
      title: rule.title,
      conclusion: rule.conclusion,
      varieties: rule.varieties,
    };
  });

  const activeList = evaluations.filter((e) => e.satisfied);
  const active = activeList[0] || null;

  const trace = [
    'Fakta awal dimasukkan ke memori kerja: ' + (facts.length ? facts.join(', ') : 'belum ada fakta') + '.',
    'Mesin inferensi memeriksa seluruh basis aturan yang tersedia (R1, R2, dan R3).',
  ];

  evaluations.forEach((e) => {
    if (e.satisfied) {
      trace.push(
        'Aturan ' + e.code + ' (IF ' + e.premiseText + ') terpenuhi karena seluruh fakta premis tersedia.',
      );
    } else {
      trace.push(
        'Aturan ' + e.code + ' (IF ' + e.premiseText + ') tidak dijalankan karena fakta ' +
          e.missing.join(', ') + ' tidak tersedia.',
      );
    }
  });

  if (active) {
    trace.push(
      'Sistem mengeksekusi ' + active.code + ' dan menghasilkan ' + active.conclusion,
    );
    if (activeList.length > 1) {
      trace.push(
        'Aturan lain yang juga terpenuhi (' +
          activeList.slice(1).map((e) => e.code).join(', ') +
          ') tidak dieksekusi karena penalaran berhenti pada aturan aktif pertama.',
      );
    }
  } else {
    trace.push(
      'Tidak ada aturan yang seluruh premisnya terpenuhi, sehingga sistem tidak dapat memberikan rekomendasi varietas untuk kombinasi fakta ini.',
    );
  }

  return { facts, evaluations, active, activeList, trace };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FACTS, RULES, factByCode, infer };
}
if (typeof window !== 'undefined') {
  window.FACTS = FACTS;
  window.RULES = RULES;
  window.factByCode = factByCode;
  window.infer = infer;
}
