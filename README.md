# Pemilihan Varietas Padi (Forward Chaining)

Aplikasi web sederhana untuk rekomendasi awal varietas bibit padi. Pengguna memilih agroekosistem, ketinggian lahan, dan kondisi genangan; mesin inferensi Forward Chaining mencocokkan fakta ke aturan IF–THEN, lalu menampilkan varietas beserta jejak penalarannya.

Basis pengetahuan diambil dari Bab IV makalah (Tabel 4.1 fakta F1–F6, Tabel 4.2 aturan R1–R3, Gambar 4.1 pohon keputusan). Tidak ada backend, database, atau proses build, cukup berkas statis.

## Isi

```
index.html            halaman + Tailwind CDN
assets/rules.js       basis fakta, aturan, mesin inferensi (bisa diuji Node)
assets/app.js         wizard diagnosis, hasil, riwayat (localStorage), routing hash
test/rules.test.mjs   uji inferensi
```

Halaman: Beranda · Diagnosis · Basis Pengetahuan · Riwayat. Riwayat disimpan di `localStorage` peramban, tidak dikirim ke mana pun.

## Jalankan lokal

```bash
cd app
python -m http.server 8000     # atau: npx serve .
```

Buka `http://localhost:8000`. Uji logika:

```bash
node test/rules.test.mjs
# OK: 6 kasus inferensi + 3 pemeriksaan struktur lolos
```

## Deploy ke GitHub

```bash
cd app
git init
git add .
git commit -m "Aplikasi sistem pakar pemilihan varietas padi (Forward Chaining)"
gh repo create spk-varietas-padi --public --source=. --remote=origin --push
```

Tanpa `gh`: buat repo kosong di GitHub, lalu

```bash
git remote add origin https://github.com/<user>/spk-varietas-padi.git
git branch -M main
git push -u origin main
```

## Hosting di Vercel

Opsi A (dashboard): Import Project → pilih repo → Framework Preset **Other** → Build Command kosong, Output Directory kosong → Deploy.

Opsi B (CLI):

```bash
npm i -g vercel
vercel          # preview
vercel --prod   # produksi
```

Karena hanya statis, tidak ada environment variable yang diperlukan.

## Batasan

Forward Chaining murni tidak menghitung tingkat keyakinan. Rekomendasi adalah kandidat berdasarkan aturan, bukan anjuran final; validasi penyuluh pertanian tetap diperlukan.
