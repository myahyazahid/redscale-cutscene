# Jalur Putus R2

Buka index.html di Edge dengan WebGL2. Pilih Revisi atau Acuan. Setelah selesai, W maju dan S mundur dalam simulasi. Pulihkan 12 dtk memuat ulang sesi acuan. Profil A memakai bahasa Indonesia, B memakai bahasa Inggris. Mode teks panjang khusus bahasa Indonesia.

| Waktu (detik) | Aksi |
| --- | --- |
| 0–4,6 | Pelari mengerem ketika papan runtuh. |
| 4,6–7,8 | Kamera mendekat. Tokoh menunduk ke celah dan memeriksa sisi kiri. |
| 7,8–11 | Pandangan dan kamera bergeser ke menara. |
| 11–14,2 | Kamera tinggi memperlihatkan dua penyeberangan dalam satu bingkai saat tokoh berputar. |
| 14,2–20 | Tujuh langkah sejauh 3,12 m, lalu berhenti sebelum kontrol kembali. |

Revisi menambahkan jembatan utuh di samping menara dan penanda arah sebagai usulan tata ruang prototipe. Jalan memutar ini belum terhubung ke navigasi game. Adegan pintu tetap di M2.

## Bukti dan batas

evidence/check.json mencatat perbandingan 601 sampel per profil setelah reload dengan pratinjau, kontak sepatu terhadap bidang jalan, benturan antarsepatu, skip tiga waktu, cancel, arsip, input dan pemulihan data acuan. Simulasi memakai Edge. Video 960 × 540 pada 30 fps memuat 600 frame dan sampel akhir dipakai pemutar untuk transisi. Versi samping sengaja bisu. [Satu respons eksploratif R2](evaluasi-T07.md) sudah ditinjau. Pemilik proyek menerima pilot T07. Pengukuran pacing baru dan perbandingan independen belum tersedia.

Untuk pilot terpisah, ekstrak T07-jalur-putus-R2.zip dan buka mulai.html sekali per penonton baru. Satu klip acak per orang, audio dan teks panjang Indonesia. Simpan kunci evidence/conditions.json terpisah. Tinjau apakah peserta spontan menjelaskan hambatan, memilih lintasan di sisi menara, dan bisa menunjuk bukti visualnya. Catat jawaban umum seperti mencari jalan lain secara terpisah. Bandingkan keseluruhan revisi, karena durasi, kamera, gerak dan lingkungan berubah bersamaan. Jangan gabungkan hasil dengan pilot awal.

## Reproduksi dari folder proyek

Jalankan npm ci di resources-v02 lalu dari m2-r2 jalankan node bake.mjs, node build.mjs, node check.mjs dan node record.mjs. Perlu Edge dan FFmpeg. python package.py membuat kedua arsip. Aset audio berasal dari pustaka proyek.
