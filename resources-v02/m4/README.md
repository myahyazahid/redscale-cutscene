# M4 · Redscale Cutscene 0.4.0-rc.1

**Kandidat lokal untuk evaluasi desktop.** Buka [ruang rilis](index.html) di workspace. [T12](T12.md) lulus lingkup video tetap dan hybrid lokal. [T13](T13.md) lulus struktur dan tugas uji terbatas. Kemampuan tambahan di atas baseline belum terbukti. T14 menghasilkan paket terpisah dan verifikasi bersih. Belum ada publikasi, pemasangan skill global, perubahan Zafu atau perubahan persetujuan akting T10.

## Paket dan pilihan

Folder M4-RC1 di akar proyek memuat arsip terpisah. Ekstrak ke folder baru. Periksa SHA-256 pada SHA256SUMS.txt sebelum mengganti versi kerja.

| Berkas | Pemakaian |
|---|---|
| redscale-cutscene-0.4.0-rc.1.zip | Skill dan pemeriksa Python 3 tanpa film atau runtime. Baca [panduan inti](redscale-cutscene/SKILL.md). Hanya pasang untuk penemuan otomatis jika diinginkan di kemudian hari. |
| redscale-runtime-0.4.0-rc.1.zip | [Kontrak host](runtime/README.md), core.js, hybrid.js, migrasi, dua host mandiri dan uji. Buka runtime/a/index.html dan runtime/b/index.html. Keduanya menyertakan build JS bersama dengan SHA-256 yang sama. |
| redscale-video-0.4.0-rc.1.zip | Film 1080p30 dan demo 720p hybrid. Buka video/index.html. Reel juga dapat diputar langsung lewat video/reel.mp4. |
| redscale-evidence-0.4.0-rc.1.zip | Laporan, hasil uji, kunci terpisah, data pembanding dan skrip audit. Ekstrak bersama tiga paket lain ke satu folder agar tautan lokal lengkap. |

## Dukungan

- **Real-time**. Three.js r180, WebGL2, input dan kamera milik host. A memakai karakter, meter, A/D, perspektif dan teks Indonesia. B memakai kendaraan, unit sentimeter dalam dunia host, panah, kamera ortografis dan teks Inggris. Dialog Indonesia. Kedua game memuat Gerbang serta Teluk takjub dari studi akting dan Pintu R4. Teluk takut tersedia di reel. Nama tulang berbeda di Pintu, topologi prosedural masih sama. Dua fixture bukan bukti dukungan sembarang game atau GLB.
- **Perangkat**. [Hasil RC1](metrics.md) mencakup uji fungsi Edge, Chrome dan Firefox desktop headless serta pengukuran callback Edge. [A](evidence/hosts/msedge-a.jpg) dan [B](evidence/hosts/msedge-b.jpg) setelah seek. Kamera, caption, pemulihan input dan resource diuji dari ZIP. Panel fisik 60 Hz, Android, panas, dukungan lintas GPU dan FPS 60 belum disertifikasi. Jangan menyamakan hasil callback dengan waktu kompositor M3.
- **Video**. H.264 dan AAC, WebGL2 untuk transisi ke game. [Tujuh jalur dari ZIP video](evidence/hybrid-final.json). Satu kostum tetap. Tidak ada klaim streaming tahan gangguan. Jika kostum atau cabang cerita berubah, pilih real-time.
- **Skill**. Satu skrip inspeksi read-only untuk jejak JSON terukur. Tidak mengimpor GLB langsung, tidak mengklaim perbaikan universal, pelatihan model atau penerjemahan tulang otomatis. Tanpa batas kaki dari host, RC1 melaporkan ukuran tanpa vonis. [Matriks 42 skenario](benchmark.md) membedakan uji kontrak sintetis dari validasi visual.

## Pemasangan, pembaruan dan rollback

[Uji lokasi bersih](evidence/install.json) memakai ekstraksi sementara di luar checkout. Jalankan node verify.mjs dari runtime untuk pemeriksaan deterministik tanpa npm, browser, credential atau cache build. Output yang diharapkan adalah 1.800 frame, dua host dan lima pemulihan. Browser dibuka di konteks baru dengan penguji Playwright eksternal. Perangkat dan driver yang sama tetap dipakai. Pengujian tidak memodifikasi konfigurasi akun Codex.

Skill RC0 → RC1 → RC0 → RC1 diuji melalui penunjuk direktori sementara dan validator struktur. [Runtime M3 → RC1 → M3 → RC1](evidence/upgrade.json) memakai lifecycle dari dua folder terisolasi termasuk pemuatan lama yang selesai terlambat. Hash jadwal pose sama. Manifest skema 1 dengan fps dan frames dimigrasikan ke salinan skema 2 dengan rate dan seconds. Konflik ditolak. Ini migrasi deskriptor klip, terpisah dari manifest build a dan b. Simpan arsip serta state asal sebelum mengganti import. Untuk rollback pulihkan keduanya. Pembatalan klip tidak membalikkan transaksi game yang sudah dikomit sebelumnya.

## Masalah terbuka dan pemeliharaan

1. Ulangi [brief](eval/brief.txt) pada input baru dengan pemicu otomatis dan telemetri token serta biaya bila tersedia. Sesi terkendali ini tidak mendeteksi perbedaan akurasi. Jangan menganggap penilaian teks sebagai preferensi manusia. RC1 sesudah koreksi diuji deterministik saja.
2. Untuk mereproduksi jeda, jalankan node browser.mjs msedge --perf dari salinan runtime dengan dependensi penguji. Bandingkan daftar indeks pada metrics.md, lalu catat kompositor dan beban lain sebelum menyimpulkan penyebab. Ulangi pada perangkat target tanpa beban paralel.
3. Jika model berubah, ulangi T13 dengan kunci tersembunyi baru. Jika Three.js berubah, ulangi kedua host, kesetaraan kamera dan decode warna. Jika rig atau solver berubah, regenerasi profil dan jalankan kembali T09, T10 serta kontrol kontak setelah bake. Jika cue atau encoder berubah, ulangi T12 termasuk fallback. Bekukan keluaran per versi, jangan menimpa pembanding lama.
4. Sebelum distribusi eksternal, minta integrator lain mengulang langkah dari paket. Skala hasil terbatas pada workstation ini. Kegagalan harness dicatat di T12. Pada build awal, aturan resolusi core.js turut mengenai three.core.js dan menyebabkan ekspor hilang. Resolusi sekarang hanya untuk import relatif persis ./core.js. Hanya build yang berhasil dipaketkan.

## Reproduksi maintainer

Di checkout sumber, gunakan dependensi terkunci resources-v02 dengan Node 24, Python 3, NumPy, FFmpeg, FFprobe dan browser penguji. Dari folder m4 jalankan node build.mjs, node upgrade.mjs, python grade.py, python regression.py, python benchmark.py. Jalankan python release.py --perf dengan validator skill-creator lokal tersedia, kemudian python metrics.py, python video-check.py, node portal.mjs dan python freeze.py. Untuk ekspor ulang ikuti T12. build.mjs mengambil manifest dan data tertanam host M3 lokal. Arsip pengguna tidak memerlukan checkout untuk playback atau node verify.mjs. Simpan salinan baseline sebelum menjalankan ulang pembuat paket.

Three.js berlisensi MIT. Aset demo dan audio yang dipakai berasal dari proyek sendiri. Rekaman suara fiktif dan efek dibuat sebelumnya menggunakan Sound. Musik Pintu hanya berasal dari proyek yang sama. Tidak ada profil privat, jawaban penonton mentah atau kredensial yang disertakan. Hak penggunaan eksternal tetap mengikuti hak materi masing-masing. Tidak ada pemberian lisensi publik baru.

## Keputusan performa RC1

Enam belas pemutaran Edge mencakup 6.480 pose terjadwal. Sebanyak 8 pose tidak teramati oleh callback dalam tiga pemutaran. p95 terburuk 35,4 ms dan tidak ada interval ≥100 ms. Gerbang B saat reload mencatat p99 68,1 ms, sedikit di atas angka pembanding 66,67 ms dalam PRD. Coba ulang lewat node browser.mjs msedge --perf dan periksa indeks awal putaran 0 di B. Uji ini belum memenuhi dasar untuk menjanjikan seluruh profil performa. Video tetap telah diperiksa secara terpisah dan seluruh 1.800 frame terdekode.
