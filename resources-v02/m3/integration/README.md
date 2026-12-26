# T11 · Integrasi dua game lokal

Buka [Dermaga senja](a/index.html) dan [Tidal rover](b/index.html) secara terpisah. Keduanya menjalankan modul m3.1.0 yang sama, dipaketkan dengan Three.js r180. Hash kode bersama dan ukuran HTML tersedia pada [manifest A](a/manifest.json) dan [manifest B](b/manifest.json). B diuji dari salinan HTML di direktori sementara. Tidak ada permintaan HTTP pada uji fungsi.

| Bagian | A | B |
|---|---|---|
| Dunia dan tujuan | Karakter di dermaga, tiga lentera | Kendaraan di petak, tiga penanda |
| Input dan kamera | A/D, perspektif | Panah, ortografis |
| Jam | setAnimationLoop | requestAnimationFrame |
| Satuan sumber dunia | meter | sentimeter pada grup skala 0,01 |
| Bahasa teks | Indonesia | Inggris |
| Pemetaan Pintu | Nama pendek | Prefiks scout., bake B |

Bahasa audio Indonesia pada kedua host. Perbedaan rig dalam integrasi Pintu mencakup nama dan tampilan pada hierarki prosedural yang sama. Dua proporsi rig dan panjang gagang berbeda diuji di studio T09. Pemeriksaan GLB berbobot adalah pengujian terpisah. Dua host ini adalah contoh khusus, sehingga belum membuktikan kompatibilitas dengan kerangka game pihak ketiga.

## Hasil dan batas

- [Tabel pengukuran](metrics.md) mencantumkan versi browser, distribusi per pemutaran, startup, biaya pengembalian kontrol, jumlah frame hilang dan statistik kompositor. Anggaran pembanding 30 fps memakai p95 ≤36,67 ms, p99 ≤66,67 ms dan nol jeda ≥100 ms. [Panel terdeteksi pada 144 Hz](evidence/display.json). Pengujian headless tidak mengukur foton di panel. Belum ada pengukuran panel fisik 60 Hz atau Android, termasuk pengujian panas. Chrome diperiksa fungsinya saja.
- Tiga browser memeriksa 15 posisi skip pada tiga adegan per halaman, jeda, seek, lanjut setelah simulasi tab tersembunyi, pembatalan arsip, kegagalan aset dan pemetaan, audio terlambat atau ditolak, perubahan resolusi saat cut dan pembatalan selama pemuatan. Hambatan audio diuji melalui injeksi status. Aset dan pemetaan gagal mengembalikan game tanpa komit. Komit skip tidak berulang. Posisi kamera A identik setelah B. Setelah sepuluh siklus Gerbang, metrik stabil di A sebanyak 66 geometri, B 65, keduanya nol tekstur, dua program dan nol sumber aktif. Ini penghitung Three.js dan audio, bukan audit seluruh heap driver.
- [Uji jam sintetis](evidence/clock.json) memutar ketiga adegan di kedua profil. Seluruh matriks dunia, visibilitas, kamera, FOV dan teks pada 30 pose per detik memiliki hash urutan yang sama saat diberi tick 60 dan 144 Hz. Uji ini memisahkan determinisme dari kecepatan GPU.
- [Run pendahuluan](evidence/initial.json) dibuat sebelum koreksi kamera. Dua nilai ekstrem di Gerbang muncul antara sampel awal dan kedua tanpa kehilangan pose. Alat lama menggunakan timestamp callback yang dapat mendahului akhir persiapan. Alat final mengawali seri dengan waktu sesudah play selesai, mencatat durasi masuk secara terpisah dan membuang timestamp callback sebelum titik tersebut. Perubahan instrumen tidak membuktikan peningkatan kecepatan render.
- Pada [frame 129 Pintu B](evidence/door-b-129.jpg) terlihat shot listen, 24 draw dan 5.358 segitiga. Tidak ada perubahan shot pada titik itu. Pelacakan tidak membuktikan penyebab jeda lama 177,4 ms. Saat beberapa pengukuran dan aktivitas desktop berjalan bersamaan, ulangan ketiga Pintu B sempat kehilangan 14 pose di luar f129–133. Jejak presentasi Pintu A juga mencatat dua jeda ≥100 ms. Pengulangan terpisah menguji pengaruh beban bersamaan. Kedua hasil tetap disimpan. Korelasi beban belum memastikan sebab.
- Gambar dengan hitungan segitiga tertinggi per klip tersedia untuk [A Gerbang](evidence/a-gate-peak.jpg), [A Pintu](evidence/a-door-peak.jpg), [B Gerbang](evidence/b-gate-peak.jpg) dan [B Pintu](evidence/b-door-peak.jpg). Metrik ini tidak mengukur biaya GPU per frame. Puncak sama di beberapa pose memakai kemunculan pertama.

## Reproduksi

Jalankan dari folder ini setelah npm ci di resources-v02. Gunakan Edge dan Chrome desktop serta Firefox dari Playwright. Jalankan pengukuran satu per satu tanpa aktivitas GPU lain. Gunakan direktori salinan jika hasil historis perlu dipertahankan.

~~~powershell
node build.mjs
node clock.mjs
node test.mjs msedge
node test.mjs chrome
node test.mjs firefox
node test.mjs msedge --perf
node test.mjs firefox --perf
node trace.mjs
node presentation.mjs
node presentation.mjs --repeat
node summarize.mjs
~~~

## Hasil pengulangan

Firefox mencatat semua pose di 16 pemutaran. Edge mencatat seluruh pose di 15 dari 16 pemutaran. Semua delapan pemutaran Pintu B pada dua browser memuat f129–133. Saat Pintu diuji terpisah, kompositor Edge mencatat 420 presentasi per host, p95 A 34,98 ms dan B 34,93 ms, tanpa jeda ≥100 ms. Ini mendukung penggunaan pilot desktop dengan beban terbatas. Belum ada jaminan saat beban lain berjalan bersamaan.
