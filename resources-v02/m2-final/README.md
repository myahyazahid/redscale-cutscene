# M2 · Verifikasi akhir dua adegan

**T08 PASS untuk MVP offline.** M2 ditutup dalam lingkup pilot yang diterima pemilik proyek pada T07. Jalur Putus R2 dan Suara di Balik Pintu R4 alternatif A menjadi acuan tahap berikutnya. Perbandingan penonton independen seluruh kondisi FR00 dan kualifikasi kinerja perangkat produksi belum lengkap.

[Buka kedua adegan](index.html) · [Hasil uji browser](evidence/verify.json) · [Video](evidence/media.json) · [Pengukuran awal](evidence/pace.json) · [Ulangan](evidence/repeat.json)

## Pemahaman per kondisi FR00

| Adegan | Audio penuh + teks | Bisu + teks | Audio + teks panjang |
|---|---|---|---|
| Jalur Putus R2 | Teknis lulus, belum ada respons | Teknis lulus, belum ada respons | Teknis lulus, satu respons mengenali jembatan putus dan memilih jalur kanan menuju bangunan |
| Suara di Balik Pintu R4 | Teknis lulus, satu respons mengaitkan pengakuan tamu dengan dua bayangan dan keputusan menunda akses | Teknis lulus, belum ada respons | Teknis lulus, belum ada respons |

[Evaluasi Jalur Putus](../m2-r2/evaluasi-T07.md) · [Evaluasi Suara di Balik Pintu](../m2-door-r4/evaluasi-T07.md). Tujuh respons eksploratif di seluruh riwayat revisi, dua di antaranya pada kandidat akhir. Jumlah individu dan pengalaman sebelumnya belum terverifikasi. Dua bayangan tidak memastikan jumlah tamu. Pilihan arah dan tindakan merupakan jawaban tertulis. Pemeriksaan input W/S dilakukan di simulasi. Tidak ada respons buatan atau data mentah dalam paket. Penilaian tidak membuktikan hasil yang sama pada kondisi tanpa jawaban atau perbandingan kausal antarversi.

## Pemeriksaan teknis

- Dua pemutar dimuat ulang di Edge untuk profil A dan B. Setiap profil diperiksa tiga kali dengan kondisi audio dan teks berbeda. Data setelah reload cocok dengan hasil bake pada 12 kombinasi. Total 2.044 sampel adegan dan profil termasuk pose terminal, masing-masing dibandingkan pada tiga kondisi. Enam shot jembatan dan lima shot pintu teramati saat pemutaran penuh.
- [Jalur Putus](../m2-r2/evidence/check.json) cocok dengan evaluasi pose langsung. Tidak ditemukan benturan antarsepatu atau pergeseran tumpuan bermakna. [Suara di Balik Pintu](../m2-door-r4/evidence/check.json) dibandingkan dengan gerak R3 dan jadwal sulih suara R4. Pose, properti dan kamera tetap. Pengujian mencakup pergantian teks dan pemulihan acuan.
- Keempat kombinasi adegan dan profil menolak masing-masing enam kerusakan pada salinan data. Kasus meliputi lompatan tubuh, teks salah, perubahan properti dini, hilangnya sampel terminal, kamera nonnumerik dan waktu audio negatif. Semua 24 kasus ditolak.
- Skip sebelum dan sesudah perubahan, lewati berulang, batal, jeda, seek, arsip dan input awal diuji. Selesai atau skip menghasilkan satu komit, kamera dan kendali pulih, audio berhenti. Status akhir jembatan putus dan rute timur, atau pintu terkunci. Arsip mempertahankan progres. Uji pendek jembatan semula membaca f599 pada batas tetap 550 ms. Pemeriksa kini menunggu status selesai hingga tiga detik. Kedua profil lulus uji ulang tanpa mengubah pemutar.
- Enam MP4 profil A didekode penuh pada 960 × 540, 30 fps. Jembatan 600 frame dan pintu 420 frame. Versi bisu identik secara aliran video dengan versi standar dan tidak memiliki trek audio. Audio teks panjang identik dengan audio standar. Teks panjang menggunakan bahasa Indonesia dan memberi petunjuk lokasi lebih eksplisit. [Uji halaman gabungan](evidence/index.json) memeriksa pemutaran enam video satu per satu dan lebar halaman 375 piksel. Pemeriksaan ini tidak menguji perangkat seluler nyata.

## Pemutaran 720p

Edge 159.0.4402.78, Intel UHD Graphics melalui ANGLE D3D11, 1280 × 720, median interval callback 6,9 ms. Angka di bawah mengukur interval perubahan frame pada pemutar dengan requestAnimationFrame, bukan presentasi fisik panel. Waktu mulai dihitung terpisah dari interval antarframe.

| Adegan dan profil | Mulai ms | p50 ms | p95 ms | p99 ms | Maks ms | Frame terlewat |
|---|---:|---:|---:|---:|---:|---:|
| Jembatan A | 100,7 | 33,9 | 42,1 | 42,7 | 43,2 | 0 |
| Pintu A | 16,4 | 34,2 | 42,0 | 42,8 | 48,8 | 0 |
| Jembatan B | 31,5 | 33,9 | 42,3 | 43,2 | 44,1 | 0 |
| Pintu B | 29,1 | 34,4 | 42,1 | 44,7 | 177,4 | 5 |
| Pintu B ulang 1 | 105,5 | 33,5 | 42,1 | 42,9 | 43,7 | 0 |
| Pintu B ulang 2 | 17,1 | 34,0 | 42,1 | 42,7 | 48,1 | 0 |

Pemutar melewatkan f129–133 pada detik 4,3 dalam satu pengukuran. Callback juga tertunda 177,4 ms. Penyebab belum diketahui. Dua pengulangan tidak mereproduksi jeda tersebut. Tidak ada cut yang hilang. Usulan p95 36,7 ms untuk 30 fps pada layar 60 Hz belum dibuktikan. Seluruh p95 di sini melampaui angka itu pada lingkungan sekitar 144 Hz. Tindak lanjut kinerja masuk T11, termasuk pengukuran pada layar 60 Hz dan pelacakan jeda. Cakupan hanya simulasi lokal, tanpa klaim integrasi Zafu, navigasi game atau sertifikasi perangkat.

## Reproduksi

Ekstrak arsip ke folder baru. Buka resources-v02/m2-final/index.html. Video dan pemutar mandiri tidak memerlukan internet. Untuk mengulang pemeriksaan, jalankan npm ci dari resources-v02 dengan Node, Edge, FFmpeg dan Python tersedia. Jalankan node check.mjs dari m2-r2 dan m2-door-r4 masing-masing. Dari m2-final jalankan node verify.mjs, node pace.mjs, node pace.mjs --repeat, node long.mjs, python media.py dan node index-check.mjs secara berurutan. Pengujian menulis ulang bukti, gunakan salinan. Skrip distribusi package.py dijalankan di repositori yang memiliki kedua arsip sumber.

Aset prosedural dan audio berasal dari proyek Redscale. Musik, efek serta suara fiktif dibuat dengan Sound. Dua dialog pembanding pintu menggunakan satu profil penjaga baru. Pelafalan kata memastikan disunting dan sambungannya masih sedikit terdengar. [Lisensi Three.js](../licenses/three.txt).
