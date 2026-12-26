# Redscale Cutscene · Resources v02

**Mulai di [Host A](hosts/a/index.html)** dengan Edge atau Chrome desktop. Buka file langsung, pilih Putar. Pilih lokasi dan variasi di kanan atas. Gunakan Awal, Lewati, langkah 1/30 detik atau slider. Setelah selesai atau skip, tekan W/S untuk uji perpindahan terbatas. Mode inspeksi tidak mengubah progres. Pilih [Host B](hosts/b/index.html) untuk membandingkan kamera dan renderer yang dibuat oleh host, karakter berbeda ukuran dan teks Inggris. Tidak perlu server untuk melihat hasil.

![Urutan dua adegan](evidence/story.jpg)

| Animatic | Versi acuan | Satu perubahan |
|---|---|---|
| Jalur putus · 12 detik | [Putar](test-scenes/bridge-clean.mp4) | [Papan tetap utuh](test-scenes/bridge-intact.mp4) |
| Suara di balik pintu · 14 detik | [Putar](test-scenes/door-clean.mp4) | [Bayangan muncul lebih awal](test-scenes/door-early.mp4) |

MP4 adalah animatic 960 × 540, 12 fps, suara Indonesia, teks tertanam. Acuan berarti tanpa injeksi yang dipilih. Animasi masih kasar, misalnya kaki meluncur, tubuh mundur tanpa langkah lengkap, dan mulut karakter sederhana belum bergerak. Penilaian kualitas tetap terbuka.

## Isi dan cara pakai

- [Inspektor offline](inspect.html) membaca file lokal. Pilih salah satu dari 16 BVH di animations. Bandingkan gaya ID saat diam dan FW saat maju. Aktifkan Putar/Jeda, geser posisi, orbit dan zoom. [Indeks](animations/styles.json) memuat 82.117 frame dari delapan gaya. Satuan asli dipertahankan. Kalibrasi tinggi dan arah tiap rig sebelum menggabungkan.
- Pilih [guard](characters/guard.glb) atau [scout](characters/scout.glb) di inspektor. Masing-masing menyimpan dua klip transformasi hierarki pada 30 Hz, run_stop_turn dan listen_retreat. Keduanya memakai gerak sumber sama. Karakter terdiri atas bagian kaku dan belum memiliki bobot kulit. Periksa set statis di environments atau properti kursi dan pohon di props. Animasi papan runtuh dijalankan kode lab, tidak ikut GLB statis.
- Untuk wajah, pilih rocketbox-female-adult-02.glb dari resources-v01/models di inspektor. Tersedia [sembilan pose](facial/poses.json) dan kontrol intensitas. [Indeks 70 klip lama](animations/v01.json) merujuk aset saudara, tanpa menduplikasi data. Dua fitur ini membutuhkan folder v01. Semua path data di manifest dihitung dari root resources-v02.
- [Lokasi](environments/sets.js) mencakup jembatan, ruang pintu, koridor, hutan, kota, tangga, ruang gelap dan padang. Enam lokasi tambahan adalah set uji statis. [Cahaya](lighting/presets.js), [pecahan kayu](vfx/dust.js), [gerakan](animations/pose.js) dan [kamera](cinematography/camera.js) dapat disunting terpisah.
- [Audio](audio/index.json) memuat WAV suara luar, penjaga, ketukan, langkah, kayu patah, angin dan musik. [Timeline](test-scenes/scenes.json) berisi detik cue, gain, shot dan teks. Buka audio/* berdasarkan nama di indeks. Suara sudah direkam dan tidak memerlukan layanan cloud saat diputar.
- [Riset](references/riset.md) · [Protokol T01](storytelling/T01.md) · [10 cacat dan satu acuan](error-dataset/cases.json) · [Form hasil](error-dataset/runs.csv) · [Hak pakai](licenses/README.md) · [Hash paket](manifest.json).

![Inspektor ekspresi, BVH dan GLB](evidence/inspect.jpg)

## Bukti dan batas T01

[Uji Edge](evidence/browser.json) melewati A → B → A pada konteks browser terpisah. Tiap putaran menjalankan 14 pemeriksaan pengulangan state saat seek, 18 pemeriksaan hasil skip pada kombinasi adegan dan pilihan, serta dua uji play, audio aktif, skip dan input. Pengulangan state membandingkan posisi, waktu, caption dan status. Pengujian tersebut tidak mengukur seluruh piksel, ketepatan setiap cacat atau mutu artistik. [Pemeriksaan ekspor](evidence/decode.json) mendekode empat video, memeriksa durasi, perbedaan frame sampel dan kesamaan audio tiap pasangan.

Mesin lokal melaporkan Intel UHD Graphics dan NVIDIA GeForce RTX 3050 6GB Laptop GPU, 144 Hz. Pengujian otomatis memakai SwiftShader, DPR 1. handoffMs adalah interval callback untuk 20 pembaruan setelah skip. Angka ini tidak dapat dipakai sebagai FPS gameplay GPU fisik. Kedua host dibangun mandiri dari kode bersama. B mensimulasikan loop game sederhana. Belum ada validasi game terpisah, perbedaan skeleton produksi, atau pemulihan progres game nyata.

**T01 masih terbuka.** Perlu baseline agent tanpa skill dalam konteks terisolasi, kasus baru dengan kunci di luar workspace, kelompok penonton baru, pengujian tanpa interupsi dan baseline gameplay perangkat fisik. Jangan memakai contoh publik sebagai data tertahan. Aset lanjutan seperti dialog dua tokoh terlihat, sinkronisasi bibir, interaksi fisik antartokoh serta VFX cuaca belum tercakup.

## Reproduksi dari direktori ini

Node 24, npm, Edge, Python 3 dan FFmpeg dengan libass. Gunakan salinan kerja karena perintah memperbarui hasil. Instalasi tidak diperlukan untuk HTML atau MP4.

~~~powershell
npm ci
node tools/export.mjs
npm run build
node tools/inspector.mjs
npm test
node tools/check-inspector.mjs
node tools/reels.mjs
python tools/verify.py
python tools/catalog.py
~~~

check-inspector dan catalog memerlukan foundation-v01 serta resources-v01 berdampingan seperti pada repo. Montase JPG dibuat dari cuplikan hasil inspeksi. styles.py opsional untuk mengunduh ulang subset dari Zenodo. manifest.json mencatat hash berkas publik kecuali manifest utama itu sendiri. Salinan audio mentah, file kelanjutan Sound dan node_modules dikecualikan.

