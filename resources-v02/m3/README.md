# M3 · Pilot cutscene lintas proyek

Buka [ruang tinjau](index.html) dengan Edge desktop. Dari paket ZIP, ekstrak seluruh isi lalu buka MULAI.html. Halaman pertama memisahkan [tes cerita](direction/test.html) dan [tes gerak](demos/review.html) dari materi produksi. Jangan membuka kunci atau video berlabel sebelum penilaian. Tidak ada pengunggahan jawaban.

## Keputusan pilot

Run M3-20261227-01 memakai Three.js r180 dan runtime m3.1.0. Hasil berikut hanya berlaku untuk contoh lokal yang diuji.

| Tahap | Bukti | Keputusan |
|---|---|---|
| T09 | [Kontak](contact/README.md) dan [pemutar](demos/README.md) | Lulus pada meja, silinder dan dua varian gagang prosedural. Kritik pasangan manusia masih terbuka. |
| T10 | [Dua film, denah dan storyboard](direction/README.md) | Uji teknis dan [pilot pemahaman cerita](direction/evaluasi-T10.md) lulus. Reaksi pengelana masih kaku. |
| T11 | [Integrasi](integration/README.md) dan [waktu per putaran](integration/metrics.md) | Kontrol game pulih pada tiga browser desktop. Belum ada sertifikasi layar 60 Hz atau Android. |

Pemeriksaan tangan mencakup enam kombinasi rig dan klip, tiga versi per kombinasi. Keenam acuan cacat terkoreksi dan enam usulan dengan slip kaki ditolak. Deteksi pada klip sintetis terpisah menemukan 24 dari 24 insiden. Tidak ada temuan palsu pada 18 jendela bersih. Hasil ini belum menunjukkan ketepatan pada animasi bebas. Uji bobot GLB tidak melibatkan pemindahan animasi hasil koreksi ke avatar impor. Wildkeeper, Zafu, SMPL dan MotionCritic tidak termasuk cakupan validasi.

T10 memuat dialog 13 detik dan pengungkapan makhluk besar 11 detik. Keduanya diputar ulang sebagai adegan 3D di host bersama pembanding Pintu R4. M2 tetap memakai keputusan terpisah. Uji penonton M2 tidak dipakai sebagai jawaban baru.

## Reproduksi dan hak pakai

- Pemutar mandiri memakai aset lokal. Untuk membangun ulang, gunakan Node 24, npm ci dari resources-v02, Playwright Firefox, Edge, Chrome, FFmpeg dan Python 3. Ikuti langkah dalam setiap laporan. Urutan kerja dimulai dari contact, demos, integration dan direction. Jalankan node smoke.mjs lalu python package.py dari m3 setelah bukti lengkap. [Uji halaman](smoke.json) memeriksa tautan, dimensi dan sumber video. [Manifest](manifest.json) memuat SHA-256. Paket mengecualikan model referensi GLB asli, node_modules, data profil suara privat dan jawaban mentah.
- Runtime menggunakan [Three.js MIT](../licenses/three.txt). Audit bobot memakai [meshoptimizer](../licenses/meshoptimizer.txt). Peta vertex dan indeks diperoleh dari [Microsoft Rocketbox](../licenses/rocketbox.md) © 2020 Microsoft, konversi ch-bas, [kredit](../licenses/credits.md). KinemIQ dan Quaternius menggunakan [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Gerak [Open Motion Project by ACCAD, The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data) berlisensi [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), dikonversi ke glTF, diubah skala dan root, diterapkan pada mannequin dan diproyeksikan menjadi zona 2D.
- Dialog, efek, atmosfer dan musik Pintu memakai rekaman proyek yang sebelumnya dibuat dengan Sound. Pintu memakai suara penjaga R4 dengan suntingan internal dari rekaman yang sama. Tidak ada suara baru yang disimpan pada M3. Tidak ada pemberian lisensi publik baru.
