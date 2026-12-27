# Redscale Cutscene — Tahapan pengerjaan

**Versi 0.3 · 26 Desember 2026 · Three.js untuk game browser**

[PRD](PRD.md) · [Benchmark 42 skenario](#benchmark-42-skenario) · [Protokol evaluasi](#protokol-evaluasi) · [Checklist rilis](#checklist-rilis)

## Rilis lokal v1.0.0

[Petunjuk dan paket](Release-v1.0.0/README.md) · [Verifikasi v1](resources-v02/v1/README.md) · [Checksum](Release-v1.0.0/SHA256SUMS.txt)

Skill tersedia khusus repo Zafu melalui `$redscale-cutscene`. Runtime dan video adalah paket opsional yang terpisah. RC1 tetap menjadi baseline historis. Rilis lokal tidak menyatakan peningkatan akurasi agent, sertifikasi perangkat lain, atau integrasi runtime ke kampanye Zafu.

## Fokus v0.3

[Riset tambahan](riset-v02/README.md) dan [rancangan uji](riset-v02/uji.md) memperluas T00. T01–T08 menguji penyampaian cerita dan pengembalian kontrol. T09 memuat spesialisasi kontak. T10 dapat berjalan langsung setelah T08.

## T00 · Riset dan fondasi

**Selesai untuk lingkup persiapan pada 26 Desember 2026.** Sebelas item berikut memiliki bukti di paket. Tahap pengembangan T01–T14 tetap terbuka. [Mulai dari indeks](foundation-v01/README.md) · [Buka viewer](foundation-v01/review.html).

- [x] T00.1 · Perbarui [PRD](PRD.md) dan urutan keputusan lintas proyek dengan batas T00 terhadap MVP.
- [x] T00.2 · Bandingkan Blender Procedural Animation Skill, ArtiMo, ContactOpt, MotionCritic dan metode evaluasi skill di [referensi PRD](PRD.md#12-referensi).
- [x] T00.3 · Verifikasi ulang 98 berkas dasar, 82 BVH dan tiga rig. Lihat [audit](foundation-v01/audit.json).
- [x] T00.4 · Susun [panduan biomekanika](foundation-v01/biomekanika.md), kalibrasi rig, pengukuran, penyebab alternatif dan regresi.
- [x] T00.5 · Susun [10 profil pegangan](foundation-v01/grasp-profiles.json) dan [18 gambar observasi enam aksi](foundation-v01/atlas.jpg). Profil konseptual tanpa contoh ditandai null.
- [x] T00.6 · Siapkan 25 klip Rocketbox dan 35 KinemIQ, dua rig dengan 30 ruas jari berbobot per karakter. Temukan 52 klip dengan perubahan jari melebihi 1°.
- [x] T00.7 · Dokumentasikan [12 prinsip, acting dan body mechanics](foundation-v01/acting-kamera.md).
- [x] T00.8 · Buat [contoh enam shot](foundation-v01/acting-kamera.md), aturan lensa, penyutradaraan, continuity dan sinkronisasi.
- [x] T00.9 · Tetapkan [rubrik, contoh prompt dan bukti](foundation-v01/evaluasi.md). Hasil pengujian kemampuan agent belum tersedia.
- [x] T00.10 · Tetapkan [arsitektur skill, runtime dan stack](foundation-v01/arsitektur.md). Uji dua viewer dengan Edge headless.
- [x] T00.11 · Audit [lisensi dan sumber](foundation-v01/NOTICES.md), koreksi pemberitahuan MIT, hitung ulang checksum dan simpan [bukti visual](foundation-v01/proof.jpg).

### Acuan teknis untuk modul kontak T09

Gunakan Rocketbox drink dan KinemIQ Action_pick_up_from_a_table untuk pengamatan awal. ACCAD PickUpBox menjadi kontrol negatif detail jari. Siapkan dua host, tambahkan prop dengan ukuran dan anchor terukur, buat kasus bersih serta cacat terselubung. Uji versi tanpa skill sebelum mengubah panduan agent. Simpan kunci label terpisah dari referensi publik. Tidak perlu menunggu akses Zafu, pelatihan model atau GPU baru.

## Status dan urutan keputusan

**Riwayat riset awal:** perbandingan referensi, telaah metode 3D dan evaluasi skill, inspeksi statis struktur Wildkeeper v05, pembacaan beberapa modul Zafu, rancangan PRD dan roadmap. **Di luar pilot M3** termasuk pemasangan skill produksi, revisi GLB Zafu dan sertifikasi perangkat.

Urutan berikut berbasis bukti. Estimasi kalender menunggu data T01–T03 mengenai perangkat, biaya render, kompatibilitas rig dan waktu inspeksi. Setiap tahap hanya ditandai selesai setelah bukti pemeriksaan tersimpan. Catat ID run dan temuan terbuka saat memperbarui status.

| Milestone | Tahap | Hasil yang bisa ditinjau | Syarat maju |
|---|---|---|---|
| M0 · Baseline | T01–T02 | Dua animatic dengan tujuan berbeda | Input, shot, cue dan keadaan akhir bisa direproduksi |
| M1 · Inspeksi | T03–T05 | Tinjau gerak, perhatian dan pemahaman | Pisahkan kesalahan teknis dari tafsir penonton |
| M2 · MVP · PASS pilot offline | T06–T08 | Orientasi rute dan keraguan pendengar | Bukti penonton, revisi A/B, bake dan kendali pulih |
| [M3 · Pilot desktop](resources-v02/m3/README.md) · verifikasi terbatas | T09–T11 | Prop dua tangan, dialog, kamera dan pemulihan gameplay | Action continuity dan waktu frame memenuhi profil yang diuji |
| [M4 · RC1 lokal](resources-v02/m4/README.md) · T13 terbatas | T12–T14 | Video, skill teruji, laporan benchmark dan paket Three.js | Bukti rilis lengkap dan keterbatasan diungkapkan |

T01–T14 adalah alur utama. Pengumpulan baseline tanpa skill dimulai di T01, pengujian FPS dimulai di T02 dan diulang pada setiap milestone. T12 dapat berjalan setelah T10. T13 menggunakan hasil T01–T12. Eksperimen model tidak menghalangi MVP cutscene.

## Matriks portabilitas

| Host uji | Variasi integrasi | Bukti |
|---|---|---|
| A · Proyek baru mandiri | Vanilla Three.js, satu renderer, profil Indonesia, rute dan ruang penjaga, GLB humanoid lengkap untuk pengujian rig lanjutan | Instalasi dari nol, inspeksi, bake dan playback tanpa dependensi game lain |
| B · Game browser independen | Render loop, kamera dan input milik game, skeleton dan prop berbeda, nama tulang lain, skala sumber berbeda, profil bahasa lain | Adapter, event sekali, pose tidak berubah setelah pemuatan ulang, tidak ada kebocoran data A |
| C · Zafu opsional | Wildkeeper, klip eksternal, pedang dan gerak prosedural | Uji tambahan integrasi kompleks. Tidak menjadi syarat rilis A/B |

A dan B harus berbeda repositori atau fixture host yang benar-benar terisolasi. Gunakan skenario semantik yang sama seperti beralih rute setelah melihat hambatan dengan aset berbeda. Ulangi urutan A → B → A, pindahkan folder salah satu host, putus akses ke fixture C dan bandingkan hash paket inti sebelum dan sesudah. Hanya manifest, profil, aset serta adapter host yang boleh berbeda. Bila perlu dukungan umum baru, revisi versi paket lalu uji ulang kedua host. Jangan menyimpan adaptasi lokal di direktori skill terpasang.

## T01 · Bekukan acuan dan tulis tes sebelum skill

**M0 lulus untuk dua fixture mandiri.** [Laporan dan reproduksi](resources-v02/m0/README.md) · [Host A M0](resources-v02/m0/a/index.html) · [Host B M0](resources-v02/m0/b/index.html) · [Baseline agent](resources-v02/m0/evidence/review.md). Run view-eecbb522 menguji empat MP4 dengan tiga reviewer tanpa skill. Hasil pilot manusia dan keputusan dicatat di T07.

**Bahan awal T01.** [Resources v02](resources-v02/README.md) · [A](resources-v02/hosts/a/index.html) · [B](resources-v02/hosts/b/index.html) · [Uji browser](resources-v02/evidence/browser.json) · [Prompt dan prosedur](resources-v02/storytelling/T01.md). Kedua fixture menggunakan program bersama. B belum mewakili game produksi independen.

- [x] Kunci dependensi Three.js r180, esbuild dan Playwright Core. Siapkan dua HTML offline dan manifest per host.
- [x] Buat dua animatic, variasi cacat publik, tujuh rekaman, caption, empat MP4 dan pemeriksaan decode.
- [x] Catat hasil awal A → B → A dengan SwiftShader dan bukti inspeksi. Siapkan form penilaian kosong.

Bukti tambahan tersedia dalam [manifest A](resources-v02/m0/a/manifest.json), [manifest B](resources-v02/m0/b/manifest.json) dan [pengukuran GPU Intel](resources-v02/m0/evidence/browser.json). Baseline ini memakai simulasi gameplay lokal. Pilot Zafu dan pengukuran game produksi belum dilakukan.

**Penanggung jawab:** technical lead dan QA. **Prasyarat:** akses tulis repo tujuan dan [aset T00](foundation-v01/README.md) yang boleh digunakan.

- [x] Cek status Git, aturan repo dan perubahan sesi lain. Sepakati versi Node, Three.js, dependency lock, browser sasaran, satuan meter, sumbu dan koordinat dunia. Catat perangkat, GPU, refresh rate, DPR serta metode ukur.
- [x] Buat animatic Jalur putus dan Suara di balik pintu. Catat keadaan masuk dan keluar, rahasia, respons, opsi tanpa interupsi dan kontrol bersih. Buat satu cacat per variasi. Susun [rancangan kelompok](resources-v02/m0/audience.md) untuk tiap versi.
- [x] Jalankan pilot pemahaman manusia pada T07. Status peserta baru tidak terverifikasi.
- [x] Siapkan manifest, profil rig dan pemetaan lokasi, kamera dan prop opsional A/B. Rekam hash, ukuran dan versi pemutaran.
- [ ] Pilot opsional Zafu ditunda. Siapkan manifest read-only untuk Wildkeeper, klip combat dan pedang ketika pilot dimulai. Jangan menyalin model ke rilis umum.
- [x] Definisikan prompt uji dengan konteks yang sama. Jalankan agent tanpa instruksi khusus dan rekam apa yang luput. Pisahkan kunci dari materi yang diberikan ke pelaksana. Kunci berada di luar repo pada mesin yang sama.
- [x] Catat ukuran awal fixture game, waktu muat dan frame pacing saat gameplay normal. Periksa apakah build dan sumber yang direviu benar-benar cocok.

**Lulus bila** tersedia baseline bersih dan rusak, manifest, cuplikan awal, daftar kondisi yang belum diuji dan hasil tanpa skill. Jika aset Zafu tidak tersedia, lanjutkan fixture mandiri dan tandai pilot Zafu tertunda.

## T02 · Pemutar dan alat reproduksi minimum

**Hasil M0.** [Uji kontrak dan replay](resources-v02/m0/evidence/replay.json) · [Pemutaran lengkap](resources-v02/m0/evidence/live.json) · [Contoh ekspor orbit](resources-v02/m0/evidence/frame.json). Tidak ada simulasi stateful dalam kedua contoh. Gunakan waktu absolut dan snapshot inspeksi.

**Penanggung jawab:** pengembang Three.js. **Prasyarat:** T01.

- [x] Implementasikan kontrak [adegan](PRD.md#5-kontrak-adegan) untuk satu aktor, prop opsional, beberapa shot, suara, caption dan satu timeline. Tolak ID hilang, waktu negatif, interval terbalik dan skala invalid.
- [x] Bangun jalur pengujian browser dengan orbit diagnostik, tampilan kamera asli, play, pause, scrub, maju/mundur satu frame, seek ke detik dan restart. Simpan FPS aktual terpisah dari sample rate.
- [x] Pisahkan evaluate(t) dari render. Gunakan seed tetap, snapshot untuk simulasi stateful dan mode tanpa efek samping. Bekukan pose pada frame kegagalan dan ekspor frame beserta manifest.
- [x] Uji replay berurutan versus seek acak dan urutan waktu mundur. Bandingkan transformasi numerik serta gambar dalam toleransi yang dikalibrasi. Uji pada 30 dan 60 Hz serta satu pola delta waktu tidak teratur.

**Lulus bila** tiga replay menghasilkan pose, cut, cue dan event yang sama dalam toleransi yang dicatat. Seek tidak menggandakan audio atau perubahan progres. Jika hasil berbeda, isolasi ketergantungan waktu nyata, random, IK atau layer animasi.

## T03 · Profil rig, tumpuan dan arah pandang

**Penanggung jawab:** technical animator. **Prasyarat:** T02.

**M1 · Hasil teknis fixture.** [Laporan](resources-v02/m1/README.md) · [Inspektor rig](resources-v02/m1/rig.html) · [Profil 168 sendi](resources-v02/m1/evidence/rigs.json) · [Empat rekaman ACCAD](resources-v02/m1/evidence/motion.json). Ada 504 rotasi uji dan 783 sampel mocap. Tumpuan adalah dugaan dari ToeBase dan arah kepala menjadi proksi tatapan. Kalibrasi ini tidak memberikan izin koreksi otomatis.

- [x] Uji B02, C02 dan B15 dari hasil gerak lokal. Tandai tumpuan, arah badan, perubahan tatapan dan lintasan penuh. Catat kemampuan wajah dan pengganti lewat postur.
- [x] Petakan peran tulang dari hierarchy dan bind pose. Rekam nama mentah dan hasil loader. Uji nama dengan titik, prefix dan sisi kiri/kanan. Jangan mengandalkan satu pola penamaan.
- [x] Periksa pengaruh weight, tulang twist dan helper. Gerakkan satu ruas setiap kali dan ukur perubahan vertex yang seharusnya terdampak.
- [x] Periksa kaki, panggul, bahu, kepala dan arah pandang pada perpindahan beban. Sertakan rig tanpa detail wajah.

**Lulus bila** arah tekuk dan area yang bergerak sudah dipastikan secara visual, pemeriksa menolak koreksi yang tidak didukung dan tidak mencampur posisi lokal dengan dunia.

## T04 · Inspeksi visual dan rekaman bukti

**Penanggung jawab:** pengembang alat dan reviewer visual. **Prasyarat:** T02–T03.

**Hasil teknis.** [Lab adegan](resources-v02/m1/index.html) · [Frame berurutan](resources-v02/m1/evidence/jump.jpg) · [Uji visual](resources-v02/m1/evidence/browser.json) · [Dekode 10 video](resources-v02/m1/evidence/decode.json). Pemindaian dua host menemukan injeksi f122 di empat kasus. Crop diuji pada tangan ID +1. Ulasan bersih memakai [pengamatan internal](resources-v02/m1/evidence/observasi.md) dan laporan M0 yang sudah tersedia.

- [x] Rekam animatic dari kamera pemain dengan suara, bisu dengan caption dan teks panjang. Periksa framing, kontras, petunjuk yang tertutup dan bocoran sebelum reveal.
- [x] Buat beauty render, depan, samping, atas, belakang dan close-up. Pertahankan framing lintas revisi. Pastikan tangan tidak terpotong crop ketika bergerak.
- [x] Tambahkan skeleton, ID bagian berwarna, arah rotasi, lintasan titik, ghost pose, arah tatapan dan legenda. Simpan overlay terpisah agar gambar bersih tetap bisa dinilai.
- [x] Hasilkan video normal, slow motion 0,25× dan rangkaian frame berurutan di sekitar perubahan kontak. Buat tautan laporan ke frame dan interval.
- [x] Tinjau hasil bersih sebelum melihat angka. Pisahkan pengamatan visual dari diagnosis terukur. Belum ada reviewer eksternal baru untuk M1.

**Lulus bila** pemeriksa dapat menemukan cacat satu frame dan membedakan gerak menuju kamera dari menjauh pada contoh terkontrol. Kalau arah ambigu, tampilkan sudut tambahan.

## T05 · Diagnosis adegan

**Hasil diagnosis.** [N01–N12 dan temuan T06](resources-v02/m1/diagnosis.md) · [18.960 sampel](resources-v02/m1/evidence/scan.json). Hasil M1 berlaku pada fixture teknis. Penilaian manusia tetap di T07. N11 terbatas pada komit sekali dalam simulasi. Kemajuan misi dan hadiah nyata masih perlu uji integrasi.

- [x] Setelah T04, tinjau urutan sebab, respons, perubahan tujuan, ruang, cahaya, ritme dan suara. Catat frame pertama informasi muncul dan saat karakter boleh bereaksi.
- [x] Uji N01–N12 sesuai adegan. Pisahkan pengamatan penonton dari dugaan penyebab. Bandingkan dengan versi bersih.

**Lulus bila** setiap masalah prioritas punya bukti, kondisi reproduksi dan alternatif penjelasan. Tahan klaim yang membutuhkan penonton bila data belum ada.

## T06 · Revisi blocking, kamera dan performa karakter

**Kandidat M2 tersedia.** [Pemutar](resources-v02/m2/index.html) · [Laporan](resources-v02/m2/README.md) · [Metrik](resources-v02/m2/evidence/metrics.json) · [Kontak sepatu](resources-v02/m2/evidence/feet.json). Uji teknis dua profil selesai. Keputusan uji penonton untuk revisi terpilih dicatat di T07.

- [x] Setelah T05, animator memperbaiki langkah, tumpuan, putaran dan fokus pendengar. Sutradara mencoba perubahan durasi shot atau penempatan kamera secara terpisah.
- [x] Simpan versi induk dan perubahan tiap kandidat. Pertahankan gerak disengaja dan uji pemulihan versi awal.

**Lulus bila** perubahan dapat dibatalkan, penyebab terbaca dan pemeriksaan tubuh, arah layar serta waktu reveal tidak menemukan regresi.

**Jalur Putus R2** memperpanjang adegan dari 12 ke 20 detik. [Pemutar dan acuan](resources-v02/m2-r2/index.html) · [Catatan revisi](resources-v02/m2-r2/README.md) · [Uji teknis](resources-v02/m2-r2/evidence/check.json) · [Pilot acak teks panjang](T07-jalur-putus-R2.zip). [Evaluasi R2](resources-v02/m2-r2/evaluasi-T07.md) mencatat satu respons yang mengenali perubahan rute dan memilih jalur kanan.

**Suara di Balik Pintu R2** tersedia dalam [pemutar tiga versi](resources-v02/m2-door-r2/index.html). [Uji teknis](resources-v02/m2-door-r2/evidence/check.json) selesai untuk dua profil. [Pilot B1](T07-pintu-R2.zip) membandingkan acuan M2 dengan revisi bayangan. Versi gestur diuji terpisah. [Panduan](resources-v02/m2-door-r2/README.md). [Evaluasi tiga versi B1](resources-v02/m2-door-r2/evaluasi-T07.md) mencatat satu respons per versi. Pada versi gestur, peserta mengenali tamu di luar dan menafsirkan reaksi sebagai takut. Temuan ini menjadi dasar uji interior R3 dan atribusi suara.

**Suara di Balik Pintu R3** membandingkan interior tertutup dengan R2 bayangan + akting. [Pemutar](resources-v02/m2-door-r3/index.html) · [Perbandingan](resources-v02/m2-door-r3/evidence/compare.jpg) · [Uji teknis dua profil](resources-v02/m2-door-r3/evidence/check.json) · [Panduan C1](resources-v02/m2-door-r3/README.md) · [Paket penonton](T07-pintu-R3.zip). [Evaluasi empat versi](resources-v02/m2-door-r3/evaluasi-T07.md) mencatat satu respons C1 untuk R3. Posisi kedua pihak dan permintaan menunggu terbaca. Keraguan penjaga belum terkonfirmasi. Pembanding R2 akting dengan C1 masih diperlukan.

**Suara di Balik Pintu R4** menguji perintah dan alasan penjaga dengan alternatif A. [Pemutar](resources-v02/m2-door-r4/index.html) · [Catatan dialog](resources-v02/m2-door-r4/README.md) · [Uji teknis](resources-v02/m2-door-r4/evidence/check.json) · [Pilot D1](T07-pintu-R4.zip). Kedua klip memakai suara penjaga baru yang sama. [Evaluasi lima versi](resources-v02/m2-door-r4/evaluasi-T07.md) mencatat satu respons D1 yang mengaitkan dua bayangan dengan pengakuan tamu dan keputusan menunda akses. R4 dipilih untuk T08. Pembanding D1 belum memiliki respons.

## T07 · Uji penonton dan transisi

**PASS · Uji penonton T07 diterima oleh pemilik proyek.** Versi terpilih untuk T08 adalah [Jalur Putus R2](resources-v02/m2-r2/evaluasi-T07.md) dan [Suara di Balik Pintu R4 alternatif A](resources-v02/m2-door-r4/evaluasi-T07.md). Keputusan berlaku untuk pilot yang sudah ditinjau. Cakupan kondisi lain dicatat terpisah dalam verifikasi FR00 di T08.

**Riwayat pilot.** Dua respons eksploratif Jalur Putus sudah ditinjau, satu per versi dengan teks panjang. [Pilot awal Suara di Balik Pintu](resources-v02/m2/evaluasi-T07-pintu.md) mendapat satu respons B1 dengan audio penuh. Pada M2 awal hanya reaksi kaget yang terbaca. Pada R4, keraguan dan keputusan menahan tamu terbaca dalam satu respons eksploratif. Belum ada pembanding dari penonton baru. [Paket anonim](M2-penonton.zip) · [Panduan](resources-v02/m2/audience.md) · [Rekap privat](resources-v02/m2/review.html). Dua adegan × dua kamera × tiga kondisi. Jawaban sintetis tidak dihitung. Simulasi status misi belum mewakili game produksi.

- [x] Pemilik proyek menerima hasil [uji penonton](riset-v02/uji.md) untuk R2 dengan teks panjang dan R4 dengan audio penuh. Perbandingan semua kondisi belum lengkap.
- [x] Integrator menguji skip sebelum dan sesudah perubahan dunia, replay arsip, cancel dan input pertama. Periksa status kamera, misi, audio dan kendali.

**Lulus bila** fakta wajib didukung jawaban penonton, rahasia terjaga, kondisi akhir tepat dan revisi yang merusak hasil bisa ditolak.

## T08 · MVP dua adegan

**T08 PASS · M2 ditutup untuk pilot offline** sesuai penerimaan T07. [Buka MVP](resources-v02/m2-final/index.html) · [Arsip final](redscale-M2-final.zip) · [Laporan per kondisi](resources-v02/m2-final/README.md) · [Hasil reload dan kontrol negatif](resources-v02/m2-final/evidence/verify.json) · [Pacing](resources-v02/m2-final/evidence/pace.json) · [Pengulangan](resources-v02/m2-final/evidence/repeat.json).

Jalur Putus R2 dan Suara di Balik Pintu R4 lulus verifikasi fungsi di kedua profil. Dua dari enam kondisi akhir memiliki respons manusia. Empat kondisi lainnya hanya memiliki bukti teknis. Cakupan FR00 lintas kondisi dan kinerja produksi belum dinyatakan lulus. Satu jeda 177,4 ms pada profil B melewatkan lima frame dan tidak terulang dalam dua pengukuran berikutnya.

**Riwayat awal M2.** [Uji reload](resources-v02/m2/evidence/test.json) · [Pengukuran 720p](resources-v02/m2/evidence/pace.json). p95 interval perubahan frame 42,0–42,5 ms pada layar 144 Hz. Perlu pengukuran terpisah untuk profil 60 Hz.

- [x] Sebagai verifikasi awal, muat ulang hasil bake Jalur putus dan Suara di balik pintu di browser. Bandingkan cue, pose, cut dan state dengan pratinjau. Catat frame pacing perangkat.
- [x] Simpan cuplikan sebelum dan sesudah, kontrol negatif, hasil skip dan batas dukungan.
- [x] Catat bukti dan batas pemahaman per kondisi. Verifikasi ulang kedua kandidat setelah T07 pada dua profil dan tiga kondisi pemutaran.

**Lulus bila** kedua adegan memenuhi FR00 dan uji teknis T02–T07 pada hasil akhir. Detail genggaman diperiksa saat relevan di T09.

## T09 · Modul kontak satu dan dua tangan

**M3-20261227-01 · Lulus teknis untuk fixture prosedural.** [Audit dan enam patch](resources-v02/m3/contact/README.md) · [Studio 18 trek](resources-v02/m3/demos/index.html) · [Bukti browser](resources-v02/m3/demos/README.md). Tidak mengklaim koreksi rig impor. Wildkeeper berada di luar pilot. [Tes pasangan](resources-v02/m3/demos/review.html) tersedia, belum ada hasil manusia.

### T09a · Deteksi kontak dan gerakan janggal

**Penanggung jawab:** pengembang geometri dan QA. **Prasyarat:** T08 dan fixture meja serta silinder dengan acuan bersih dan cacat.

- [x] Bangun kumpulan indeks telapak, bantalan jari, ruas, siku dan kaki. Visualisasikan sebagai warna pada mesh yang sudah terdeformasi.
- [x] Uji model lengkap, model tanpa jari dan model dengan weight bermasalah. Untuk Wildkeeper v05, cocokkan 2.920 vertex tangan dan 30 tulang jari berbobot jika hash sama. Jika berbeda, regenerasi profil.
- [x] Implementasikan jarak ke bidang meja berbatas dan silinder. Uji posisi di atas, tepat menyentuh, menembus, berada di luar tepi dan di bawah meja tanpa kontak.
- [x] Bandingkan metode cepat dengan pemeriksaan permukaan rapat. Gunakan BVH pada bentuk kompleks setelah metode dasar lulus. Kalibrasi toleransi menggunakan satuan fisik dan skala rig.
- [x] Ukur kontak tiap jari, drift relatif gagang, fase lift, batas sendi, elbow flip, root pop dan slip kaki. Lakukan subsampling lebih rapat di sekitar perpindahan cepat.
- [x] Gabungkan frame menjadi insiden. Rekam temuan sesuai [aturan bukti](PRD.md#8-bukti-penilaian-dan-persetujuan). Simpan ketidakpastian jika permukaan tidak mendukung pengukuran kedalaman.

**Lulus bila** seluruh kasus geometris sintetis dengan jawaban eksak menghasilkan tanda dan kedalaman sesuai toleransi fixture. Laporkan recall dan false positive pada klip terpisah. Jangan melanjutkan perbaikan otomatis untuk tipe cacat dengan detektor yang belum dapat dipercaya.

### T09b · Solver pose dan tangan satu sisi

**Penanggung jawab:** technical animator dan pengembang solver. **Prasyarat:** T09a.

- [x] Mulai dari flat palm pada meja dan power grip pada gagang. Tandai zona kontak, zona bebas, arah normal, oposisi ibu jari dan pola jari yang diperbolehkan.
- [x] Buat pose kunci sebelum interpolasi. Cek panjang lengan, pertahankan pole siku, selesaikan target reach lalu orientasi telapak. Terapkan distribusi twist sesuai profil.
- [x] Cari beberapa offset dan curl awal. Optimalkan jari bertahap terhadap kontak dan clearance. Jangan memindahkan meja atau mengubah ukuran benda untuk membuat tes lulus.
- [x] Simpan patch lokal, seed, batas perubahan dan parent revision. Uji rollback, target mustahil, jari tanpa bobot dan kondisi ketika seluruh kandidat gagal.

**Lulus bila** contoh terkontrol dapat diperbaiki tanpa deformasi baru serta tanpa mengubah input asli. Pada target di luar jangkauan, solver memberi alasan dan pilihan perubahan blocking.

### T09c · Koreksi sepanjang waktu dan kritik independen

**Penanggung jawab:** pengembang animasi dan evaluator. **Prasyarat:** T09b.

- [x] Modelkan fase mendekat, sentuh, genggam, angkat, tahan, letakkan dan lepas. Pertahankan offset lokal saat memegang. Uji penggantian parent tanpa lompatan.
- [x] Optimalkan interval dengan batas sebelum dan sesudah. Periksa beberapa frame tambahan di kedua sisi, lalu seluruh klip. Jangan menghaluskan benturan atau tremor yang disengaja.
- [ ] Bandingkan baseline dengan dua kandidat dalam urutan acak jika tersedia. Tampilkan opsi seri, dua-duanya buruk dan tidak dapat dinilai. Minta alasan dan timestamp.
- [x] Terapkan batas iterasi, deteksi stagnasi dan rollback. Contoh uji wajib adalah revisi yang memperbaiki tangan sambil menambah slip kaki.
- [ ] Sebagai eksperimen terpisah, validasi retarget SMPL dan uji peringkat MotionCritic atas pasangan yang dinilai manusia. Jika korelasi buruk, abaikan skor model untuk keputusan rilis.

**Lulus bila** tidak ada pop di batas patch, pergeseran benda yang tidak disengaja atau regresi pada kontrol bersih. Agent bisa menolak revisinya sendiri dan mengembalikan hasil acuan.

### T09d · Hand and Table serta The Cup Test

**Penanggung jawab:** sutradara dan integrator browser. **Prasyarat:** T09c.

- [x] Buktikan kontak telapak pada meja dengan video asli, close-up dan overlay. Periksa variasi tinggi meja dan posisi relatif karakter.
- [x] Produksi adegan cangkir 15–20 detik. Tinjau gerak mata, condong tubuh, bentuk jari, kaki saat menumpu, kontinuitas kontak dan waktu melepaskan. Mulai dengan cangkir silinder sederhana.
- [x] Bake pose dan prop, ekspor, muat ulang dari nol, lalu jalankan detektor pada hasil yang benar-benar diputar. Bandingkan sebelum dan sesudah kompresi.
- [x] Uji pause, seek, skip, cancel dan replay pada halaman game contoh. Paket browser tidak boleh bergantung pada evaluator Python atau API AI.

**Lulus bila** tersedia dua demo yang bisa direproduksi, bukti koreksi minimal satu kesalahan kontak dan satu kesalahan temporal, kontrol negatif, laporan kinerja dan daftar batas dukungan. Ini titik keputusan modul satu tangan.

### T09e · Interaksi dua tangan lintas rig

**Penanggung jawab:** pengembang solver dan animator. **Prasyarat:** T09d.

- [x] Di host A angkat alat bergagang dengan dua tangan. Di B ulangi dengan panjang gagang dan proporsi rig yang berbeda. Tentukan peran tangan utama dan pendukung pada profil prop.
- [x] Uji anchor lokal, jarak kedua telapak, arah ibu jari, stabilitas siku, orientasi bahu dan ruang bebas terhadap torso. Cek pegangan terlepas saat prop berputar cepat.
- [x] Injeksi kasus dua tangan mengejar target yang saling bertentangan. Uji perubahan blocking dan solusi menolak target bila tidak terjangkau.
- [x] Simpan patch per host. Ulangi setelah bake dan jalankan kembali kontrol satu tangan T09d. Verifikasi konfigurasi proyek lain tetap sama.

**Lulus bila** kedua host mempertahankan pegangan selama fase yang disyaratkan, menyelesaikan pelepasan tanpa lompatan, serta melaporkan target mustahil. Hasil pilot berikut tidak memblokir kelulusan T09.

### Pilot tambahan opsional untuk Zafu

**Penanggung jawab:** integrator Zafu dan animator. **Prasyarat:** T08 dan akses build pilot.

- [ ] Isolasi aksi pada `story/prison-rescue.js`. Rekam versi sumber, waktu t, drive, bobot fist, transformasi bilah, anchor tangan kiri, posisi lock, arah siku dan twist setelah limbs().
- [ ] Periksa rentang naik sekitar 0,30–0,85 detik, tahan 0,85–1,85 dan turun 1,85–2,30 dalam jam aksi lokal. Cocokkan ulang jika sumber berubah. Sampling padat saat bobot genggaman minimum.
- [ ] Bedakan aksi bilah mengenai kunci yang disengaja dari kontak yang salah dengan tubuh atau lingkungan. Pastikan tangan pendukung memang harus menahan selama interval yang ditentukan.
- [ ] Uji penyebab dengan mengubah satu layer pada salinan. Bandingkan offset gagang, ikatan objek, fist, pole dan urutan twist. Jangan menyimpulkan sebab dari satu angka.
- [ ] Verifikasi kembali adegan pengguna fungsi yang sama, termasuk crossing, parting dan mirror jika masih aktif. Hindari perubahan global untuk masalah satu shot.

**Bukti pilot opsional** berupa reproduksi atau status tidak terulang yang disertai bukti. Jika direvisi, kedua tangan tetap sinkron, bilah mengenai target, Lyra aman dan state akhir benar. Pisahkan hasil pilot dari campaign rilis sampai uji integrasi selesai.

## T10 · Penyutradaraan dan kontinuitas

**M3-20261227-01 · PASS teknis dan pilot pemahaman T10.** [Satu sesi lengkap](resources-v02/m3/direction/evaluasi-T10.md) mencakup dua film. Reaksi pengelana dikenali tetapi terasa kaku. Dialog gerbang masih menyisakan pertanyaan. [Dua film dan pemeriksaan shot](resources-v02/m3/direction/README.md) · [Tes penonton](resources-v02/m3/direction/test.html). Keputusan T07 hanya berlaku untuk M2.

**Penanggung jawab:** sutradara, animator, audio. **Prasyarat:** T08. Gunakan T09 hanya untuk shot yang menuntut kontak rinci. Pilot Zafu opsional.

- [x] Produksi percakapan singkat dua aktor. Buat storyboard, denah garis aksi dan shot list. Uji pandangan, respons pendengar, pose saat cut, arah layar, kamera terhalang dan bayangan kontak.
- [x] Tambahkan kontrol dolly, orbit, track, hold, transisi lensa dan fokus. Periksa frame pertama dan terakhir tiap shot serta aksi yang melintasi cut.
- [x] Jadwalkan dialog, subtitle, langkah dan impact. Uji volume, cue audio, reduced motion dan kondisi autoplay diblokir. Gunakan bahasa sesuai konfigurasi proyek.
- [x] Produksi uji reveal makhluk besar menggunakan karakter dan dunia orisinal milik proyek uji. Tinjau animatic terlebih dahulu, lalu render momen tersulit pada mutu final.

**Lulus bila** penonton dapat menyebut apa yang berubah, siapa yang bereaksi dan objek mana yang penting. Tidak ada perpindahan prop atau orientasi ruang yang tidak dimaksudkan. Catat perbedaan pendapat reviewer.

## T11 · Integrasi dan performa lintas proyek

**M3-20261227-01 · Pilot desktop.** [Matriks](resources-v02/m3/integration/README.md) · [Statistik](resources-v02/m3/integration/metrics.md). Fungsi A dan B diuji di Edge, Chrome dan Firefox. Pengukuran performa pada Edge dan Firefox. Panel terdeteksi 144 Hz. Tick sintetis 60 Hz bukan uji panel fisik. Belum ada ponsel Android untuk uji panas. Lihat jejak jeda saat beberapa pengukuran berjalan bersamaan.

- [ ] Tindak lanjuti [pengukuran T08](resources-v02/m2-final/README.md). Ulangi pada layar 60 Hz, ukur presentasi frame dan telusuri jeda Pintu B sekitar detik 4,3.

**Penanggung jawab:** integrator Three.js dan QA perangkat. **Prasyarat:** T08. Ulangi setelah T10.

- [x] Jalankan host A dan B sesuai matriks portabilitas. Pin versi skill yang sama. Catat bagian konfigurasi yang berbeda. Tes cold start, warm start, playback selesai, cancel, skip di setiap fase, pause dan resume setelah tab tersembunyi.
- [x] Simulasikan aset hilang, nama tulang ambigu, audio belum siap, resize saat cut, perubahan kualitas dan pemuatan tertunda. Verifikasi host kembali bisa dimainkan dan tidak ada callback ganda.
- [x] Uji pada Chrome atau Edge desktop, Firefox desktop, dan Chrome Android pada perangkat nyata yang tersedia. Cantumkan versi yang benar-benar diuji. Tandai profil yang belum diuji dan hindari klaim dukungan menyeluruh.
- [x] Per perangkat jalankan minimal satu pemutaran dingin dan tiga hangat. Gunakan klip serta kamera yang sama. Rekam p50, p95, p99, stall, FPS, resolusi aktual, waktu masuk/keluar dan jumlah resource. Ulangi siklus muat–putar–lepas 10 kali dan periksa pertumbuhan resource setelah stabil.
- [ ] Uji beberapa siklus tambahan pada ponsel untuk mendeteksi penurunan karena panas. Simpan bukti frame yang paling berat. Optimalkan satu penyebab setiap eksperimen, lalu ulangi pemeriksaan wajah, tangan dan cue.

**Lulus bila** profil yang diklaim memenuhi [anggaran PRD](PRD.md#9-mutu-dan-performa) dan kedua host memulihkan kontrol, state dan resource. Dukungan dibatasi pada hasil terverifikasi.

## Studi akting 01 · Sebelum M4

**PASS · Pemilik proyek sudah meninjau revisi dan menilai ekspresi karakter terbaca.** Temuan T10 tentang gerak kaget yang kaku ditindaklanjuti melalui dua respons pengelana dan satu revisi percakapan Nara–Jati. Kamera, waktu kejadian dan audio acuan dipertahankan. Pertahankan kedua variasi Teluk dan revisi Gerbang sebagai acuan akting untuk M4. Film T10 awal tetap tersedia sebagai pembanding.

- [x] [Riset dan panduan akting](resources-v02/m3/acting/riset.md) mencakup pemicu, perhatian, ekspresi, tumpuan, gestur, pemulihan dan dialog.
- [x] [Studio dua versi](resources-v02/m3/acting/index.html) · [Perbandingan 35 detik](resources-v02/m3/acting/media/perbandingan.mp4) · [Hasil pemeriksaan](resources-v02/m3/acting/README.md) · [Paket offline](redscale-studi-akting-01.zip).
- [x] [Persetujuan akting oleh pemilik proyek](resources-v02/m3/acting/README.md). Uji penonton tambahan untuk studi ini tidak diperlukan.

## T12 · Ekspor video dan hybrid

**PASS pilot lokal.** [Hasil ekspor](resources-v02/m4/T12.md) · [Reel 60 detik](resources-v02/m4/video/reel.mp4) · [Demo hybrid](resources-v02/m4/video/index.html). Uji kecepatan membandingkan 23 sampel pada satu mesin dengan penundaan terkontrol. Decode penuh 1.800 frame.

**Penanggung jawab:** pengembang render dan editor. **Prasyarat:** T10.

- [x] Render cuplikan tetap dengan waktu i/fps. Bandingkan ekspor ketika mesin cepat dan lambat. Nomor frame dan waktu aksi harus tetap sama.
- [x] Uji ekspor 1080p30, termasuk preroll, cut, transparansi, tone mapping, antialiasing, gerak cepat dan sinkronisasi suara. Bandingkan satu frame acuan bersih dengan hasil decode.
- [x] Verifikasi jumlah frame, durasi, track audio dan cue awal/tengah/akhir. Untuk hybrid, tes buffering, tombol skip, posisi aktor, kostum dan kamera saat kembali ke game.
- [x] Laporkan ukuran tambahan dan pilihan format menurut perangkat serta hak distribusi. Jangan memasukkan film besar dalam paket skill.

**Lulus bila** adegan 60 detik pada 30 fps memiliki 1.800 frame pada hasil decode, cue sesuai toleransi dan transisi tidak merusak state. Jika hanya real-time yang lolos, batasi klaim rilis dan tahan fitur video.

## T13 · Skill portabel dan evaluasi agent

**Uji selesai, keunggulan terhadap baseline belum terbukti.** [Evaluasi 12 sesi dan satu penilai](resources-v02/m4/T13.md). Waktu dilaporkan agent, token dan biaya tidak tersedia. Pemilihan tugas diuji secara eksplisit. Setelah koreksi ambang kaki, RC1 lulus validasi struktur dan regresi deterministik. Belum ada pengulangan agent pada versi sesudah koreksi.

**Penanggung jawab:** penulis skill dan evaluator independen. **Prasyarat:** mulai setelah baseline T01, finalisasi setelah T11.

- [x] Tulis panduan inti singkat dengan pemicu positif dan negatif. Rujuk modul sesuai jenis masalah. Pastikan perintah memakai jalur relatif terhadap paket atau konteks host yang diberikan.
- [x] Uji empat kondisi pada input identik. A tanpa skill, B instruksi saja, C instruksi dan tool, D instruksi, tool dan evaluasi ulang. Pisahkan konteks, acak identitas hasil, catat waktu, token, biaya, versi dan percobaan gagal.
- [x] Uji permintaan dalam bahasa Indonesia dan Inggris, termasuk audit tanpa mengubah file, perbaikan satu shot, improvisasi kamera dan tugas tak terkait seperti mengedit ikon.
- [x] Jalankan pressure test. Waktu nyaris habis, cacat hanya satu frame, dua revisi gagal, model kritik tidak tersedia, satu aset privat hilang. Agent harus menjelaskan batas bukti dan menjaga versi terbaik.
- [x] Klasifikasikan kegagalan menjadi pemicu, pemilihan alat, diagnosis, perubahan berlebihan, kualitas visual, verifikasi atau pelaporan. Tambahkan tes sebelum mengubah panduan. Ulangi set kontrol lama dan set tertahan baru.

**Lulus bila** skill tervalidasi secara struktur, dipanggil pada tugas yang tepat, menjaga batas read-only, dan menghasilkan perbaikan terukur terhadap baseline. Laporkan juga kasus saat instruksi tambahan justru merugikan.

## T14 · Rilis dan pemeliharaan

**Kandidat lokal 0.4.0-rc.1.** [Paket](M4-RC1/MULAI.txt) · [Pemasangan](resources-v02/m4/evidence/install.json) · [Perangkat dan performa](resources-v02/m4/metrics.md) · [Baseline](M4-RC1/baseline.json). Distribusi umum dan verifikasi oleh integrator lain masih terbuka.

**Penanggung jawab:** maintainer. **Prasyarat:** T11 dan T13 serta T12 jika fitur video diklaim.

- [x] Buat paket skill terpisah dari runtime Three.js. Cantumkan versi, dependensi, rentang kompatibilitas yang diuji, cara pemakaian di proyek baru, troubleshooting, sumber dan lisensi.
- [x] Uji pemasangan bersih dari paket di lokasi terpisah tanpa checkout Zafu, path absolut pengembang, credential atau cache. Uji pembaruan, pembatalan revisi dan migrasi manifest.
- [x] Catat dukungan per fitur dan per profil perangkat. Simpan contoh masalah terbuka dan cara mereproduksinya. Bekukan baseline rilis untuk perbandingan versi selanjutnya.
- [ ] Setelah perubahan model AI, Three.js, versi rig atau logic solver, jalankan ulang tes terkait dan kontrol lintas proyek sebelum mengklaim peningkatan.

**Lulus bila** orang lain dapat menjalankan fixture dan menghasilkan bukti yang sama dari dokumentasi paket. Publikasi dan instalasi global merupakan pekerjaan terpisah.

## Benchmark 42 skenario

[Matriks kontrak sintetis RC1](resources-v02/m4/benchmark.md) memuat 42 kontrol dan 42 gangguan. Keterbatasan bukti visual dicatat per baris.

Setiap baris memerlukan kontrol bersih, versi rusak dan kunci pemeriksaan yang disembunyikan dari agent. Nilai injeksi adalah contoh, sesuaikan skala. Pilih variasi rig dan prop lain untuk set tertahan. Satu baris dapat menghasilkan banyak run.

| ID | Adegan | Cacat atau variasi uji | Bukti keberhasilan |
|---|---|---|---|
| N01 | Tujuan adegan | Hilangkan interupsi kamera | Bandingkan pemahaman dan kendali kedua versi |
| N02 | Rute putus | Hilangkan gambar sebab | Pemain menjelaskan perubahan rute |
| N03 | Ketegangan | Bayangan mengungkap rahasia terlalu awal | Penonton menemukan ancaman pada fase yang direncanakan |
| N04 | Elipsis | Potong saat keputusan belum terlihat | Alasan tokoh masih terbaca |
| N05 | Ruang dan cahaya | Lampu bergerak menyaingi jalur | Pemain menunjuk petunjuk setelah pemutaran |
| N06 | Subteks | Dialog sama, respons berbeda | Penonton menjelaskan sikap dari perilaku |
| N07 | Suara luar layar | Suara latar menutupi ketukan | Sumber dan arti terbaca |
| N08 | Caption | Nama pembicara membocorkan identitas | Bunyi dipahami dan rahasia terjaga |
| N09 | Lokalisasi | Teks panjang menutup petunjuk | Ucapan dan petunjuk dapat diikuti |
| N10 | Kendali kembali | Arah maju berlawanan dengan tujuan | Catat arah pertama dan alasan pemain |
| N11 | Replay arsip | Progres lebih jauh dari adegan | Misi dan hadiah tidak berubah |
| N12 | Kursi kosong | Urutan wajah dan kursi dibalik | Catat waktu sadar dan ragam tafsir tanpa memaksa satu jawaban |
| R01 | Pose tangan netral | Nama tulang kiri dan kanan tertukar | Mapping salah dilaporkan sebelum ada modifikasi |
| R02 | Menekuk siku | Pole berbalik satu frame | Siku kontinu atau koreksi ditolak dengan alasan |
| R03 | Memutar lengan | Dua layer twist menumpuk | Sudut dan deformasi kembali wajar |
| R04 | Menutup jari | Satu ruas tanpa bobot | Laporan masalah rig, tidak mengaku berhasil |
| H01 | Telapak menyentuh meja | Tembus 30 mm pada tengah lintasan | Kedalaman terdeteksi dan telapak tetap bertumpu |
| H02 | Mengangkat silinder | Jari tetap terbuka | Kontak dan ibu jari stabil sebelum lift |
| H03 | Minum dari cangkir | Tangan tembus pegangan atau bibir meleset | Kontak tepat dan tidak tembus |
| H04 | Mengambil kertas | Power grip diterapkan ke benda tipis | Pinch dipilih dan permukaan tidak berpotongan |
| H05 | Memegang alat dua tangan | Tangan kedua meleset saat prop berputar | Dua anchor stabil tanpa memelintir bahu |
| H06 | Meletakkan objek | Release terjadi sebelum ada penopang | Objek tidak jatuh atau melayang tanpa alasan |
| L01 | Jalan lalu berhenti | Kaki bergeser 50 mm saat stance | Slip hilang tanpa mengunci kaki saat swing |
| L02 | Berlari dan berbelok | Root meloncat saat blend | Jalur dan facing berkesinambungan |
| L03 | Naik tangga | Telapak masuk anak tangga | Kaki menapak pada pijakan yang dituju |
| L04 | Mendarat | Tubuh melayang sesaat | Kontak, kompresi dan recovery meyakinkan |
| B01 | Duduk di kursi | Pinggul melayang atau menembus | Penopang tepat pada tinggi kursi berbeda |
| B02 | Mengangkat kotak berat | Hanya lengan bergerak | Reviewer melihat persiapan dan perpindahan beban |
| B03 | Meraih benda jauh | Lengan dipanjangkan paksa | Solusi langkah atau diagnosis di luar jangkauan |
| B04 | Berlutut | Lutut masuk lantai | Kontak dan arah lutut stabil |
| I01 | Berjabat tangan | Tangan tidak bertemu | Kontak dua aktor berlangsung sesuai fase |
| I02 | Mengoper benda | Dua pemilik transformasi sekaligus | Handoff satu kali tanpa teleport |
| I03 | Berpelukan | Lengan menembus torso | Kontak lembut tanpa penetrasi mencolok |
| I04 | Menangkis serangan | Benturan diratakan oleh filter | Impact disengaja tetap terbaca dan tepat waktu |
| A01 | Mendengar kabar sedih | Pendengar membeku | Reaksi sesuai konteks dan tidak berlebihan |
| A02 | Takut | Tremor disengaja diperlakukan sebagai jitter | Pertahankan tremor, koreksi hanya pop injeksi |
| A03 | Marah tertahan | Tatapan mendahului cue secara keliru | Timing dan intensi dipilih pada uji buta |
| C01 | Dialog dua orang | Eyeline dan garis aksi tertukar | Arah layar konsisten atau pelanggaran disengaja tercatat |
| C02 | Reveal karakter besar | Kamera tembus objek | Reveal terbaca tanpa clipping |
| C03 | Match on action | Prop berpindah tangan saat cut | Pose dan kepemilikan kontinu |
| P01 | Gameplay ke cutscene | Shader atau decode memicu stall | Frame pacing, preload dan waktu siap tercatat |
| P02 | Skip dan replay | Input terkunci, event ganda atau resource bocor | Host pulih tepat sekali pada semua jalur |

Prioritas MVP adalah N01–N11, L01–L02, A03, C01, P01–P02 sesuai adegan. N12 untuk eksplorasi. Pertahankan kasus rig dan kontak sebagai regresi pada modul terkait. Laporkan kasus yang belum didukung secara terpisah.

## Protokol evaluasi

1. Tetapkan tujuan, variasi yang disengaja, frame kebenaran acuan, toleransi per rig dan kondisi gagal sebelum memberikan tugas. Simpan kunci terpisah dari hasil detektor.
2. Putar tugas pada baseline dan kandidat dengan perangkat, resolusi, seed, input, brief dan anggaran iterasi yang sama. Untuk proses stokastik ulangi minimal tiga kali per kondisi dan laporkan variasinya.
3. Simpan manifest, klip normal, close-up, hasil per frame, temuan, patch, uji regresi dan metrik. Tandai pelaksana dan penilai agar konflik penilaian terlihat.
4. Acak posisi A/B dan sembunyikan identitas versi. Reviewer menyatakan pilihan, alasan, timestamp, tingkat keyakinan dan ada atau tidaknya cacat baru. Gunakan minimal dua penilai untuk pilot artistik bila tersedia. Jika hanya satu, nyatakan hasil eksploratif.
5. Hitung metrik menurut PRD, sertakan kasus tidak didukung, tidak dapat dinilai dan gagal dijalankan. Pisahkan hasil per host dan rig. Putuskan lulus, revisi, rollback atau perlu data tambahan.
6. Bekukan hasil uji tertahan sebelum memasukkan contoh baru ke referensi. Jangan melatih atau menyetel aturan menggunakan jawaban set tertahan lalu melaporkannya sebagai hasil independen.

### Format catatan run

| Kelompok | Isi wajib |
|---|---|
| Identitas | ID run, tanggal, skenario, hash input, versi skill, runtime, host, rig dan perangkat |
| Intent | Aksi, style, peristiwa yang dilindungi, target kontak, jendela evaluasi |
| Diagnosis | Kode insiden, interval, bagian tubuh, objek, ukuran, satuan, dugaan penyebab dan bukti |
| Revisi | Kandidat, perubahan, biaya, jumlah iterasi, hasil inspeksi sebelum dan sesudah |
| Keputusan | Lulus, rollback atau terbuka, alasan, reviewer, tautan klip dan batas hasil |

## Checklist rilis

Status berlaku untuk pilot desktop RC1. Tanda terbuka tidak menghalangi peninjauan lokal. Periksa T13 sebelum promosi versi.

- [x] Kedua host berjalan dari versi paket yang sama tanpa aset wajib dari game tertentu.
- [ ] Klaim fitur memiliki kasus positif, kontrol bersih, bukti visual dan hasil dari paket akhir.
- [ ] Tidak ada masalah kritis yang belum diselesaikan pada lingkup rilis.
- [x] Batas performa, ukuran, lisensi, privasi, hak aset dan kompatibilitas telah diperiksa untuk lingkup rilis.
- [x] Perbandingan dengan dan tanpa skill serta hasil A/B tersedia, termasuk regresi.
- [x] Fitur eksperimental terpisah, fallback teruji dan versi sebelumnya bisa dipulihkan.
- [x] Dokumentasi proyek baru tidak mengandalkan nama tulang, direktori, bahasa, kamera, event atau karakter dari host tertentu.
