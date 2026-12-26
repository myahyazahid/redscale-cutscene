# Suara di Balik Pintu · R2

Buka index.html di Edge dengan WebGL2. Pilih versi di atas video. Pergantian versi menjeda adegan di frame yang sama. Gunakan tombol panah saat fokus di luar menu dan penggeser. Pulihkan M2 kembali ke kandidat sebelum revisi.

| Versi | Perubahan |
|---|---|
| Acuan M2 | Kandidat yang ditonton pada pilot B1 pertama. |
| R2 · Bayangan | Mengganti bidang terang dan dua balok dengan sebaran cahaya di lantai. Bayangan mengikuti posisi dan waktu kemunculan lama. |
| R2 · Bayangan + gestur | Di atas versi bayangan, tatapan turun lebih awal, bertahan sampai 8,34 detik lalu kembali ke pintu. Lengan naik menjelang dialog dan turun setelahnya. |

Kamera, dialog, teks standar, pijakan dan durasi 14 detik dipertahankan. Shot detail tetap satu detik mulai detik ketujuh. Jeda pengamatan diperpanjang melalui gerak kepala dalam versi gestur. Pintu tetap tertutup. Pencahayaan memakai efek prosedural di lantai, tanpa simulasi orang di luar. Rig tidak memiliki jari sehingga isyarat menahan tamu memakai lengan. Makna gestur dan bayangan perlu diuji.

[Evaluasi tiga versi](evaluasi-T07.md) · Satu respons B1 per versi. Sesi gestur dilakukan terpisah dari paket acak.

## Pilot T07

Berikan hanya T07-pintu-R2.zip kepada peserta baru. Ekstrak dan buka mulai.html. Satu klip acak per orang, audio penuh dan teks standar. Pertanyaan B1 tetap sama. Kunci teknis ada di evidence/conditions.json. Jumlah sesi acak bisa tidak seimbang. Pisahkan jawaban dari pilot sebelumnya dan hindari menghitung peserta berulang sebagai penonton baru.

Bandingkan M2 dengan R2 bayangan. Catat apakah penonton spontan mengenali bayangan, menghubungkan gerakan dengan ucapan tamu dan memahami keputusan penjaga. Pisahkan rasa kaget dari keraguan. Setelah jawaban bebas disimpan, tanyakan terpisah apa yang dilakukan penjaga pada akhir adegan dan apa buktinya. Hindari meminta tebakan jumlah tamu. Bila petunjuk sudah dikenali tetapi maksud penjaga masih sulit dibaca, bandingkan R2 bayangan dengan R2 gestur pada peserta baru lainnya.

## Verifikasi

evidence/check.json mencatat uji Edge pada profil A dan B untuk kedua versi. Data per frame dibandingkan dengan M2. Pemutar menyimpan 421 sampel termasuk pose terminal, setiap video MP4 profil A menampilkan 420 frame pada 30 fps. Audio AAC disalin langsung dari MP4 acuan. Dua versi diuji untuk skip, batal, arsip, input pertama dan pemulihan acuan. Hasil ini belum mengukur pemahaman penonton, kinerja perangkat lain, atau integrasi game.

Jalankan npm ci di resources-v02. Dari m2-door-r2 jalankan node bake.mjs, node build.mjs, node check.mjs, node record.mjs lalu python package.py dengan Edge dan FFmpeg tersedia. Gambar compare.jpg dan story.jpg adalah dokumentasi inspeksi versi ini.
