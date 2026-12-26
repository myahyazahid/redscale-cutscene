# M0 · Baseline cutscene

[Host A · teks Indonesia](a/index.html) · [Host B · teks Inggris](b/index.html) · [Hasil reviewer](evidence/review.md) · [Rencana uji penonton](audience.md)

Buka index.html di Edge desktop. A dan B bisa disalin sendiri dan diputar offline. Suara kedua host memakai bahasa Indonesia. Pilih adegan dan variasi, lalu tekan **Putar**. Bandingkan mode **Tanpa cut** dengan shot asli sebelum melihat cacat. Untuk kembali ke titik awal tekan Awal. Saat Skip atau akhir alami, W/S menggerakkan tokoh dalam batas pendek. Gameplay membuka simulasi pergerakan host tanpa menjalankan cue.

![Pemutar M0](evidence/player.jpg)

### Cuplikan awal T01

| Adegan | Acuan | Variasi publik |
|---|---|---|
| Jalur putus | [MP4](../test-scenes/bridge-clean.mp4) | [Jembatan utuh](../test-scenes/bridge-intact.mp4) |
| Suara di balik pintu | [MP4](../test-scenes/door-clean.mp4) | [Bayangan awal](../test-scenes/door-early.mp4) |

Variasi publik ini berbeda dari dua gangguan yang dipakai untuk pilot reviewer.

### Mencatat masalah

1. Jeda dan masukkan waktu dalam detik, lalu Enter. Gunakan ±1f untuk berpindah ke kisi sampel 30 Hz. FPS menunjukkan laju callback saat pemutaran atau simulasi berlangsung.
2. Klik Orbit dan seret untuk memeriksa sisi lain. Tombol Kamera asli mengembalikan framing sutradara. Orbit dipakai untuk inspeksi, bukan mengubah shot.
3. Klik Simpan frame + data. JSON memuat PNG, identitas build, waktu, kamera, transformasi, cue, progres dan manifest adegan. Uji Buka frame dengan [contoh host A](evidence/frame.json). Pemulihan memakai build yang sama dan dilakukan dalam mode inspeksi tanpa mengeksekusi event game.
4. Periksa gambar PNG pada field png bila perlu membandingkan dengan hasil render ulang. Caption digambar kembali di kanvas ekspor. Bentuk huruf dan jaraknya bisa berbeda dari CSS browser.

### Kontrak waktu

[Manifest A](a/manifest.json) dan [B](b/manifest.json) mengikat sumber, hash audio dan HTML, rig, skala, sumbu, properti dan shot. Satuan meter, +Y atas, −Z utara, +X timur. Awal interval inklusif, akhir eksklusif. Pada durasi terminal, pose terakhir dipertahankan, cue dan caption kosong. Guard memakai skala 1, scout 0,91. Keduanya hierarki kaku. Gunakan profil terpisah untuk rig berkulit.

[Evaluator](contract.js) memetakan waktu absolut menjadi pose, kamera, kehadiran bayangan, jatuhnya papan, cue dan caption. Ia memakai rig sampling sendiri. Pecahan kayu mengikuti fungsi waktu absolut, tanpa integrasi antarframe. Seed 42 dipakai untuk urutan tes. Tidak ada simulasi acak dengan riwayat tersembunyi yang memerlukan snapshot tambahan di adegan ini.

[Pemutar](player.js) mengatur AudioContext dan progres. Seek menghentikan semua sumber suara dan tidak mengubah komit progres. Resume menjadwalkan ulang sumber dengan offset. Selesai dan skip berbagi satu komit per sesi adegan. Memilih adegan atau variasi baru memulai sesi uji baru. Progres simulasi tidak disimpan ke disk.

### Bukti pengujian

- [Reproduksi numerik](evidence/replay.json) menguji 2 host × 2 adegan × 4 kondisi × 3 pola waktu, masing-masing tiga kali. Kondisi meliputi acuan, perubahan visual, suara terlambat dan cut yang hilang. Langkah 30/60 Hz dan delta variabel 1–8 tick pada kisi 60 Hz. Pose, kamera, properti, cue, teks dan urutan event dibandingkan persis dengan sampel absolut. Urutan mundur serta acak menggunakan pembanding yang sama. Ada 92 uji penolakan kontrak, termasuk waktu, ID dan skala tidak sah.
- [Uji Edge](evidence/browser.json) menyalin tiap host ke path lokal baru, membuka A → B → A dalam konteks terpisah, mengecek hash inti, serta membandingkan hash piksel RGBA pada enam waktu setiap adegan dalam urutan maju, mundur dan acak. Kriteria persis dipakai pada GPU, resolusi dan versi browser sama. DOM caption dinilai lewat state. Uji juga mencakup ekspor dan pemulihan PNG orbit, audio, pause, mode wide, input, komit sekali serta replay sesudah skip.
- [Pemutaran penuh](evidence/live.json) mencatat shot, cue, teks dan kondisi akhir dua adegan di kedua host. Pemutaran real-time ini terpisah dari 144 replay numerik. Pencatatan audio pada runtime menyatakan penjadwalan dan status sumber. Pengukuran latensi speaker belum dilakukan.
- [Baseline tanpa skill](evidence/review.md) memakai MP4 T01 yang dibekukan dari resources-v02. Data ini mengukur diagnosis versi animatic publik dengan variasi baru. Jangan gunakan kasus ini kembali sebagai set tertahan T13.

### Pengukuran perangkat

Windows, Edge 159.0.4402.78 headless, ANGLE D3D11 pada Intel UHD, layar dilaporkan 144 Hz, DPR 1, render 960 × 540. NVIDIA RTX 3050 Laptop juga terdeteksi, tetapi pengukuran ini menggunakan Intel. Setelah 12 callback pemanasan, uji merekam 60 selang requestAnimationFrame per run saat karakter dan kamera bergerak.

| Run | HTML, byte | Load, ms | Siap, ms | p50 / p95, ms |
|---|---:|---:|---:|---:|
| A pertama | 10.518.926 | 748,4 | 765,9 | 6,9 / 7,2 |
| B | 10.518.949 | 491,1 | 505,9 | 6,9 / 7,2 |
| A ulang | 10.518.926 | 530,6 | 543,2 | 6,9 / 7,2 |

Angka ini hanya baseline singkat untuk dua fixture. Cache sistem tidak dikosongkan. Callback browser tidak mengukur presentasi panel atau frame game produksi. Tidak ada benchmark Zafu, perangkat seluler atau GPU NVIDIA. Host B memiliki loop dan kamera sendiri dengan inti yang sama. Portabilitas ke engine lain belum diuji.

### Reproduksi

Gunakan salinan kerja. Dari resources-v02 jalankan npm ci dengan Node 24, lalu pindah ke m0. Edge desktop diperlukan untuk uji browser.

~~~powershell
node build.mjs
node test.mjs
node browser.mjs
node live.mjs
~~~

Build dan pengujian menulis ulang artefak terkait. Hasil waktu lokal akan berbeda. Sertakan [lisensi](../licenses/README.md) dalam distribusi. Paket M0 terpisah dari arsip resources-v02 yang dibekukan sebelumnya.

