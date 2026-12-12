/* Antarmuka sistem pakar: wizard diagnosis, hasil, riwayat, routing hash. */
(function () {
  'use strict';

  const STORAGE_KEY = 'spk-padi-riwayat-v1';
  const FACT = (code) => window.FACTS.find((f) => f.code === code);

  const wizard = { eco: null, height: null, flood: null };
  const $ = (sel, root) => (root || document).querySelector(sel);

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const chip = (code) =>
    '<span class="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-lg">' +
    esc(code) +
    '<span class="font-normal text-green-900/70">' +
    esc(FACT(code) ? FACT(code).label : '') +
    '</span></span>';

  /* ---------------- Beranda ---------------- */

  let activeStat = null;

  function renderStatDetail() {
    const panel = $('#home-stat-detail');
    document.querySelectorAll('#home-stats [data-stat]').forEach((btn) => {
      const on = btn.dataset.stat === activeStat;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.classList.toggle('border-green-500', on);
      btn.classList.toggle('ring-1', on);
      btn.classList.toggle('ring-green-500', on);
      btn.classList.toggle('bg-green-50', on);
      btn.classList.toggle('border-transparent', !on);
      btn.classList.toggle('bg-white', !on);
    });

    if (!activeStat) {
      panel.hidden = true;
      panel.innerHTML = '';
      return;
    }

    let title = '';
    let body = '';

    if (activeStat === 'facts') {
      title = 'Daftar 6 Fakta Kondisi Lahan (F1–F6)';
      body =
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
        window.FACTS.map(
          (f) =>
            '<div class="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">' +
            '<span class="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-lg">' +
            esc(f.code) +
            '</span>' +
            '<span class="text-sm text-gray-800"><strong>' +
            esc(f.group) +
            ':</strong> ' +
            esc(f.label) +
            '</span></div>',
        ).join('') +
        '</div>';
    } else if (activeStat === 'rules') {
      title = 'Daftar 3 Aturan Produksi Utama (R1–R3)';
      body =
        '<div class="space-y-2">' +
        window.RULES.map(
          (r) =>
            '<div class="border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 text-sm">' +
            '<div class="flex flex-wrap items-center gap-2 mb-1">' +
            '<span class="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-lg">' +
            esc(r.code) +
            '</span>' +
            '<span class="font-semibold text-gray-800">IF ' +
            esc(r.premise.join(' AND ')) +
            '</span></div>' +
            '<p class="text-gray-600">' +
            esc(r.conclusion) +
            '</p></div>',
        ).join('') +
        '</div>';
    } else if (activeStat === 'varieties') {
      const totalV = window.RULES.reduce((sum, r) => sum + r.varieties.length, 0);
      title = 'Daftar ' + totalV + ' Varietas Padi pada Basis Aturan';
      body =
        '<div class="space-y-4">' +
        window.RULES.map(
          (r) =>
            '<div>' +
            '<p class="text-xs font-semibold uppercase tracking-wide text-gray-600 mb-2">' +
            esc(r.code) +
            ': ' +
            esc(r.title) +
            ' (' +
            r.varieties.length +
            ' varietas)</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
            r.varieties
              .map(
                (v) =>
                  '<div class="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-800 bg-gray-50">' +
                  esc(v) +
                  '</div>',
              )
              .join('') +
            '</div></div>',
        ).join('') +
        '</div>';
    }

    panel.hidden = false;
    panel.innerHTML =
      '<div class="fade-in bg-white rounded-xl shadow border border-green-200 p-5">' +
      '<div class="flex items-center justify-between gap-3 mb-4">' +
      '<h2 class="text-base font-bold text-gray-800">' +
      esc(title) +
      '</h2>' +
      '<button type="button" id="close-stat-detail" class="text-xs font-medium text-gray-600 hover:text-gray-800 border border-gray-200 hover:border-gray-300 rounded-lg px-3 py-1 bg-white">Tutup</button>' +
      '</div>' +
      body +
      '</div>';
  }

  function renderHomeRules() {
    $('#home-rules').innerHTML = window.RULES.map(
      (r) =>
        '<div class="flex flex-wrap items-start gap-2 border border-gray-200 rounded-lg px-3 py-2">' +
        '<span class="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-lg">' +
        esc(r.code) +
        '</span>' +
        '<span class="text-sm text-gray-700"><strong>IF ' +
        esc(r.premise.join(' AND ')) +
        '</strong> → ' +
        esc(r.title) +
        ' <span class="text-gray-400">(' +
        r.varieties.length +
        ' varietas)</span></span></div>',
    ).join('');
  }

  /* ---------------- Basis pengetahuan ---------------- */

  function renderKnowledge() {
    $('#fact-rows').innerHTML = window.FACTS.map(
      (f) =>
        '<tr class="hover:bg-gray-50"><td class="px-3 py-2 font-semibold text-gray-700">' +
        esc(f.code) +
        '</td><td class="px-3 py-2 text-gray-700">' +
        esc(f.group) +
        '</td><td class="px-3 py-2 text-gray-600">' +
        esc(f.label) +
        '</td></tr>',
    ).join('');

    $('#rule-rows').innerHTML = window.RULES.map(
      (r) =>
        '<tr class="hover:bg-gray-50 align-top"><td class="px-3 py-2 font-semibold text-gray-700">' +
        esc(r.code) +
        '</td><td class="px-3 py-2 text-gray-700 whitespace-nowrap">IF ' +
        esc(r.premise.join(' AND ')) +
        '</td><td class="px-3 py-2 text-gray-600">' +
        esc(r.conclusion) +
        '</td></tr>',
    ).join('');
  }

  /* ---------------- Wizard ---------------- */

  function optionButton(label, value, group, active, hint) {
    return (
      '<button type="button" data-group="' +
      group +
      '" data-value="' +
      value +
      '" aria-pressed="' +
      (active ? 'true' : 'false') +
      '" class="text-left w-full border rounded-lg px-4 py-3 transition ' +
      (active
        ? 'border-green-500 bg-green-50 ring-1 ring-green-500'
        : 'border-gray-200 bg-white hover:bg-green-50 hover:border-green-300') +
      '">' +
      '<span class="block text-sm font-medium text-gray-800">' +
      label +
      '</span>' +
      (hint ? '<span class="block text-xs text-gray-500 mt-0.5">' + hint + '</span>' : '') +
      '</button>'
    );
  }

  function stepHeading(no, total, title) {
    return (
      '<div class="flex items-center gap-3 mb-3">' +
      '<span class="shrink-0 h-7 w-7 rounded-full bg-green-600 text-white text-xs font-bold flex items-center justify-center">' +
      no +
      '</span>' +
      '<h2 class="text-sm font-semibold text-gray-700 uppercase tracking-wide">' +
      title +
      '</h2>' +
      '<span class="ml-auto text-xs text-gray-400">langkah ' +
      no +
      ' dari ' +
      total +
      '</span></div>'
    );
  }

  function renderWizard() {
    const total = wizard.eco === 'F2' && wizard.height === 'F5' ? 3 : 2;
    let html = '<div class="space-y-6">';

    html += '<div>' + stepHeading(1, total, 'Agroekosistem lahan');
    html += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
    html += optionButton('Sawah tadah hujan', 'F1', 'eco', wizard.eco === 'F1', 'Bergantung pada curah hujan');
    html += optionButton('Sawah irigasi', 'F2', 'eco', wizard.eco === 'F2', 'Sumber air dari saluran irigasi');
    html += '</div></div>';

    if (wizard.eco) {
      html += '<div>' + stepHeading(2, total, 'Ketinggian lahan');
      html += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
      if (wizard.eco === 'F1') {
        html += optionButton('Di bawah 700 mdpl', 'F3', 'height', wizard.height === 'F3');
        html += optionButton('700 sampai 2.000 mdpl', 'F4', 'height', wizard.height === 'F4');
      } else {
        html += optionButton('Sampai 400 mdpl', 'F5', 'height', wizard.height === 'F5');
        html += optionButton('Di atas 400 mdpl', 'NONE', 'height', wizard.height === 'NONE', 'Tidak tercakup basis aturan');
      }
      html += '</div></div>';
    }

    if (wizard.eco === 'F2' && wizard.height === 'F5') {
      html += '<div>' + stepHeading(3, total, 'Kondisi lahan');
      html += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
      html += optionButton('Rawan genangan/banjir', 'F6', 'flood', wizard.flood === 'F6');
      html += optionButton('Tidak rawan genangan', 'NONE', 'flood', wizard.flood === 'NONE');
      html += '</div></div>';
    }

    const facts = selectedFacts();
    if (facts.length) {
      html +=
        '<div class="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3">' +
        '<p class="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Fakta yang terbentuk</p>' +
        '<div class="flex flex-wrap gap-2">' +
        facts.map(chip).join('') +
        '</div></div>';
    }

    const ready =
      Boolean(wizard.eco) &&
      Boolean(wizard.height) &&
      !(wizard.eco === 'F2' && wizard.height === 'F5' && !wizard.flood);

    html +=
      '<div class="flex flex-wrap gap-3 pt-1">' +
      '<button id="btn-run" type="button" ' +
      (ready ? '' : 'disabled') +
      ' class="' +
      (ready
        ? 'bg-green-600 hover:bg-green-700 text-white'
        : 'bg-gray-300 text-gray-500 cursor-not-allowed') +
      ' text-sm font-medium px-5 py-2.5 rounded-lg">Jalankan Inferensi</button>' +
      '<button id="btn-reset" type="button" class="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-lg">Atur ulang</button>' +
      '</div>';

    html += '</div>';
    $('#wizard').innerHTML = html;
  }

  function selectedFacts() {
    const facts = [];
    if (wizard.eco) facts.push(wizard.eco);
    if (wizard.height && wizard.height !== 'NONE') facts.push(wizard.height);
    if (wizard.flood === 'F6') facts.push('F6');
    return facts;
  }

  function onWizardClick(e) {
    const btn = e.target.closest('button[data-group]');
    if (btn) {
      const group = btn.dataset.group;
      const value = btn.dataset.value;
      wizard[group] = value;
      if (group === 'eco') {
        wizard.height = null;
        wizard.flood = null;
      }
      if (group === 'height') {
        wizard.flood = null;
      }
      renderWizard();
      return;
    }
    if (e.target.closest('#btn-reset')) {
      wizard.eco = wizard.height = wizard.flood = null;
      renderWizard();
      return;
    }
    if (e.target.closest('#btn-run')) {
      runDiagnosis(selectedFacts(), true);
    }
  }

  /* ---------------- Hasil ---------------- */

  function renderResult(result) {
    const active = result.active;
    let html = '<div class="fade-in space-y-6">';

    html +=
      '<div class="' +
      (active ? 'bg-green-100 border-green-200' : 'bg-amber-50 border-amber-200') +
      ' border rounded-xl p-6">' +
      '<p class="text-xs font-semibold uppercase tracking-wide ' +
      (active ? 'text-green-800' : 'text-amber-800') +
      ' mb-2">' +
      (active ? 'Aturan aktif: ' + esc(active.code) : 'Tidak ada aturan yang cocok') +
      '</p>' +
      '<h1 class="text-xl sm:text-2xl font-bold ' +
      (active ? 'text-green-900' : 'text-amber-900') +
      ' mb-2">' +
      (active ? esc(active.title) : 'Kombinasi kondisi lahan ini belum tercakup basis aturan') +
      '</h1>' +
      '<p class="text-sm ' +
      (active ? 'text-green-900/80' : 'text-amber-900/80') +
      '">' +
      (active
        ? esc(active.conclusion)
        : 'Premis aturan yang tersedia tidak terpenuhi seluruhnya. Sistem tidak memaksakan rekomendasi; silakan konsultasikan kondisi lahan ke penyuluh pertanian.') +
      '</p>' +
      '<div class="flex flex-wrap gap-2 mt-4">' +
      result.facts.map(chip).join('') +
      '</div></div>';

    if (active) {
      html +=
        '<div class="bg-white rounded-xl shadow p-6 print-block">' +
        '<h2 class="text-lg font-bold text-gray-800 mb-1">Rekomendasi varietas</h2>' +
        '<p class="text-sm text-gray-500 mb-4">' +
        active.varieties.length +
        ' varietas disebut pada aturan ' +
        esc(active.code) +
        '. Urutan tidak menunjukkan peringkat.</p>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
        active.varieties
          .map(
            (v) =>
              '<div class="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-gray-50">' +
              esc(v) +
              '</div>',
          )
          .join('') +
        '</div></div>';
    }

    html +=
      '<div class="bg-white rounded-xl shadow p-6 print-block">' +
      '<h2 class="text-lg font-bold text-gray-800 mb-4">Evaluasi aturan</h2>' +
      '<div class="overflow-x-auto"><table class="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">' +
      '<thead class="bg-gray-50 text-gray-600"><tr>' +
      '<th class="text-left px-3 py-2 font-semibold">Kode</th>' +
      '<th class="text-left px-3 py-2 font-semibold">Premis</th>' +
      '<th class="text-left px-3 py-2 font-semibold">Evaluasi</th>' +
      '<th class="text-left px-3 py-2 font-semibold">Status</th>' +
      '</tr></thead><tbody class="divide-y divide-gray-100">' +
      result.evaluations
        .map((e) => {
          const isActive = active && e.code === active.code;
          return (
            '<tr class="' +
            (isActive ? 'bg-green-50' : '') +
            ' align-top"><td class="px-3 py-2 font-semibold text-gray-700">' +
            esc(e.code) +
            '</td><td class="px-3 py-2 text-gray-700 whitespace-nowrap">IF ' +
            esc(e.premiseText) +
            '</td><td class="px-3 py-2 text-gray-600">' +
            (e.satisfied
              ? 'Benar, semua fakta premis tersedia'
              : 'Salah, fakta ' + esc(e.missing.join(', ')) + ' tidak tersedia') +
            '</td><td class="px-3 py-2"><span class="text-xs font-semibold px-2 py-0.5 rounded-lg ' +
            (e.satisfied ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600') +
            '">' +
            (e.satisfied ? 'AKTIF' : 'TIDAK AKTIF') +
            '</span></td></tr>'
          );
        })
        .join('') +
      '</tbody></table></div></div>';

    html +=
      '<div class="bg-white rounded-xl shadow p-6 print-block">' +
      '<h2 class="text-lg font-bold text-gray-800 mb-4">Jejak penalaran</h2>' +
      '<ol class="space-y-2 text-sm text-gray-700 list-decimal list-inside">' +
      result.trace.map((t) => '<li>' + esc(t) + '</li>').join('') +
      '</ol>' +
      '<p class="text-xs text-gray-400 mt-4">Konflik antaraturan diselesaikan dengan urutan R1 → R2 → R3; penalaran berhenti pada aturan aktif pertama.</p>' +
      '</div>';

    html +=
      '<div class="flex flex-wrap gap-3 no-print">' +
      '<a href="#/diagnosis" id="btn-again" class="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg">Ulangi diagnosis</a>' +
      '<button id="btn-print" type="button" class="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-lg">Cetak hasil</button>' +
      '<a href="#/riwayat" class="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-lg">Riwayat</a>' +
      '</div>';

    html += '</div>';
    $('#result').innerHTML = html;
    $('#btn-print').addEventListener('click', () => window.print());
  }

  function runDiagnosis(facts, save) {
    const result = window.infer(facts);
    renderResult(result);
    if (save) saveHistory(result);
    location.hash = '#/hasil';
  }

  /* ---------------- Riwayat ---------------- */

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function saveHistory(result) {
    const list = loadHistory();
    list.unshift({
      id: Date.now(),
      at: new Date().toISOString(),
      facts: result.facts,
      active: result.active ? { code: result.active.code, title: result.active.title } : null,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (err) {
      return iso;
    }
  }

  function renderHistory() {
    const list = loadHistory();
    const box = $('#history-list');
    if (!list.length) {
      box.innerHTML =
        '<div class="bg-white rounded-xl shadow p-8 text-center">' +
        '<p class="text-sm text-gray-500 mb-4">Belum ada riwayat diagnosis di peramban ini.</p>' +
        '<a href="#/diagnosis" class="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg">Mulai diagnosis</a>' +
        '</div>';
      return;
    }
    box.innerHTML = list
      .map(
        (item) =>
          '<div class="bg-white rounded-xl shadow p-4 flex flex-wrap gap-3 justify-between items-start">' +
          '<div class="min-w-0">' +
          '<p class="text-xs text-gray-400 mb-1">' +
          esc(formatTime(item.at)) +
          '</p>' +
          '<div class="flex flex-wrap gap-2 mb-2">' +
          item.facts.map(chip).join('') +
          '</div>' +
          '<p class="text-sm text-gray-700">' +
          (item.active
            ? '<span class="font-semibold text-green-700">' + esc(item.active.code) + '</span>: ' + esc(item.active.title)
            : '<span class="font-semibold text-amber-700">Tidak ada aturan aktif</span>') +
          '</p></div>' +
          '<div class="flex gap-2 shrink-0">' +
          '<button type="button" data-view-item="' +
          item.id +
          '" class="text-sm font-medium text-green-700 hover:text-green-800 border border-green-200 hover:border-green-300 rounded-lg px-3 py-1.5 bg-white">Lihat</button>' +
          '<button type="button" data-delete-item="' +
          item.id +
          '" aria-label="Hapus riwayat" class="text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-lg px-3 py-1.5 bg-white">Hapus</button>' +
          '</div></div>',
      )
      .join('');
  }

  function onHistoryClick(e) {
    const del = e.target.closest('button[data-delete-item]');
    if (del) {
      const id = Number(del.dataset.deleteItem);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loadHistory().filter((x) => x.id !== id)));
      renderHistory();
      return;
    }
    const view = e.target.closest('button[data-view-item]');
    if (view) {
      const id = Number(view.dataset.viewItem);
      const item = loadHistory().find((x) => x.id === id);
      if (item) {
        runDiagnosis(item.facts, false);
      }
    }
  }

  /* ---------------- Routing ---------------- */

  const TITLES = {
    beranda: 'Sistem Pakar Pemilihan Varietas Padi | Forward Chaining',
    diagnosis: 'Diagnosis | SPK Varietas Padi',
    hasil: 'Hasil | SPK Varietas Padi',
    basis: 'Basis Pengetahuan | SPK Varietas Padi',
    riwayat: 'Riwayat | SPK Varietas Padi',
  };

  function currentView() {
    const name = (location.hash.replace(/^#\/?/, '') || 'beranda').split('?')[0];
    return TITLES[name] ? name : 'beranda';
  }

  function render() {
    const view = currentView();
    document.querySelectorAll('.view').forEach((section) => {
      section.hidden = section.dataset.view !== view;
    });
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const on = link.dataset.nav === view || (view === 'hasil' && link.dataset.nav === 'diagnosis');
      link.classList.toggle('text-green-700', on);
      link.classList.toggle('font-semibold', on);
      link.classList.toggle('underline', on);
      link.classList.toggle('decoration-2', on);
      link.classList.toggle('underline-offset-4', on);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = TITLES[view];
    if (view === 'riwayat') renderHistory();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------------- Init ---------------- */

  document.addEventListener('DOMContentLoaded', function () {
    renderHomeRules();
    $('#home-stats').addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-stat]');
      if (!btn) return;
      const next = btn.dataset.stat;
      activeStat = activeStat === next ? null : next;
      renderStatDetail();
    });
    $('#home-stat-detail').addEventListener('click', function (e) {
      if (e.target.closest('#close-stat-detail')) {
        activeStat = null;
        renderStatDetail();
      }
    });
    renderKnowledge();
    renderWizard();
    $('#wizard').addEventListener('click', onWizardClick);
    $('#history-list').addEventListener('click', onHistoryClick);
    $('#clear-history').addEventListener('click', function () {
      if (confirm('Hapus seluruh riwayat diagnosis di peramban ini?')) {
        localStorage.removeItem(STORAGE_KEY);
        renderHistory();
      }
    });
    window.addEventListener('hashchange', render);
    render();
  });
})();
