# Redscale Cutscene — Product Requirements Document

**Versi 0.3 · 26 Desember 2026 · Draf untuk peninjauan · Implementasi pertama Three.js di browser**

[Roadmap dan matriks uji](TAHAPAN.md) · [Kontrak adegan](#5-kontrak-adegan) · [Mutu dan performa](#9-mutu-dan-performa) · [Referensi](#12-referensi)

## Fokus v0.3 · Pengalaman pemain

[Riset penyutradaraan dan 57 klip gerak](riset-v02/README.md) · [Tiga rancangan adegan dan protokol penonton](riset-v02/uji.md)

Mulai dari perubahan yang harus dialami pemain. Uji bagaimana pemain memahami sebab, merasakan keputusan tokoh dan kembali bermain. Riset T00 tetap menjadi acuan teknis. Prioritas rilis mengikuti bagian 1 dan 10. Belum ada validasi penonton.

## Pembaruan T00 · Fondasi lintas proyek

**Status v0.2:** fondasi riset dan paket uji siap untuk T01. Tiga rig telah dimuat oleh Three.js r180. Ini belum membuktikan portabilitas dua host, kualitas solver, atau FPS perangkat. [Indeks T00](foundation-v01/README.md) · [Pratinjau offline](foundation-v01/review.html) · [Audit](foundation-v01/audit.json) · [Hak pakai](foundation-v01/NOTICES.md).

| Keputusan produk | Bukti atau konsekuensi |
|---|---|
| Gunakan dua rig berjari dan satu kontrol tanpa jari | Rocketbox Adult 02 (80 sendi, 25 klip), KinemIQ (66 sendi, 35 klip), Studio ACCAD (22 sendi, 10 klip) |
| Ukur gerakan nyata pada ruas yang memiliki bobot | 52 dari 60 klip tambahan melewati 1° pada sedikitnya satu ruas relatif terhadap key pertama. Ini filter inventaris, bukan ambang mutu atau bukti kontak |
| Pisahkan pose referensi dari kebenaran kontak | Klip tanpa prop diberi status kontak belum terverifikasi. T09 menyiapkan properti tersinkron dan label tersembunyi. Gunakan [profil](foundation-v01/grasp-profiles.json) serta [atlas](foundation-v01/atlas.jpg) sebagai acuan |
| Tahan keputusan pada bukti yang hilang | [Rubrik](foundation-v01/evaluasi.md) memisahkan ketiadaan dukungan rig, bukti yang belum cukup dan kesalahan yang terukur. Tidak boleh menilai grip jari pada ACCAD |
| Pisahkan alat riset dari game | [Arsitektur](foundation-v01/arsitektur.md) menetapkan host sebagai pemilik clock dan renderer. Jangan menyertakan bundel pratinjau, data mentah, label atau dependency pengujian pada game |
| Jaga lisensi pada setiap turunan | Pemeriksaan isi pemberitahuan MIT dijalankan terpisah dari checksum. Tautkan setiap hasil ekspor ke ID aset, perubahan dan kewajiban atribusi |

**Syarat tambahan FR01–FR06.** Profil per rig harus mencatat arah telapak, panjang rantai, ruas yang memiliki bobot serta kemampuan twist. Gunakan [panduan biomekanika](foundation-v01/biomekanika.md) untuk membedakan kesalahan geometri, keterbatasan aset, dan koreografi disengaja. Pertahankan acuan visual tanpa overlay sebelum mencari penyebab. Uji regresi minimal pada satu rig berjari lain dan kontrol tanpa jari.

**Syarat tambahan FR07–FR09.** Periksa aksi di kedua sisi potongan dan dalam hasil decode. Pakai [latihan acting dan kamera](foundation-v01/acting-kamera.md). Uji peralihan antarrig secara mandiri sebelum integrasi game. SwiftShader hanya bukti pemuatan dan tampilan. Pengukuran FPS tetap dilakukan pada perangkat nyata.

## 1. Keputusan produk

**Redscale Cutscene adalah skill lintas proyek dengan runtime pertama untuk Three.js.** Setiap proyek menyediakan aset, gaya, bahasa, rig dan cara integrasi sendiri. Zafu adalah studi kasus opsional. Skill, runtime, instalasi serta pengujian wajib dapat berjalan tanpa akses apa pun ke Zafu.

Redscale Cutscene membantu kreator menyusun, menyutradarai, menguji dan memutar cutscene 3D di browser. Bukti pertama adalah adegan yang dapat dimainkan ulang, jawaban penonton tanpa arahan, perbandingan revisi dan hasil pengembalian kontrol.

Masalah yang memicu proyek ini berasal dari pengamatan pemain di Zafu. Tangan terlihat menembus meja, pergelangan membengkok, dan jari tetap terbuka saat memegang benda. Gerakan yang benar pada pose awal dan akhir juga dapat terlihat salah selama transisi. Laporan tersebut menjadi hipotesis uji sampai kejadian direproduksi pada build tertentu.

**Keputusan utama.** Prioritaskan tujuan adegan, akting tubuh, keterbacaan ruang, ritme gambar dan suara serta kelancaran kembali bermain. Pilih kedalaman pemeriksaan teknis sesuai risiko tiap adegan. Gunakan satu sumber adegan untuk pratinjau, pengukuran, ekspor video, dan pemutaran game. Biaya penilaian AI dan pencarian pose ditanggung saat produksi. Game dapat memutar hasil yang disetujui tanpa koneksi ke layanan AI.

| Pengguna | Pekerjaan yang perlu selesai | Bukti yang diterima |
|---|---|---|
| Sutradara atau kreator | Menentukan cerita, emosi, gaya, dan bagian yang harus dipertahankan | Animatic, perbandingan A/B dan alasan pemilihan |
| Animator atau technical artist | Menemukan frame bermasalah dan penyebabnya | Tampilan tulang, permukaan, lintasan, angka dan perubahan lokal |
| Pengembang Three.js | Memasang cutscene tanpa membuat game tersendat atau kehilangan kontrol | Demo terintegrasi, kontrak event, profil performa, uji skip dan pemulihan |
| Agent produksi | Memutuskan kapan perlu revisi, berhenti, atau meminta penilaian manusia | Instruksi singkat, alat terukur, laporan yang dapat diputar ulang |

### Batas rilis

| Prioritas | Lingkup |
|---|---|
| P0 · MVP | Brief, animatic, blocking, gerak tubuh dan tatapan, kamera dan cut dasar, cahaya, dialog pendek, caption, evaluasi penonton, koreksi lokal, replay deterministik, skip dan pemulihan kontrol di browser |
| P1 · Pilot lintas proyek | Solver tangan dan kontak rinci, interaksi dua tangan, dialog multiaktor, kamera lanjutan, integrasi dua host dan ekspor video |
| P2 · Perlu eksperimen | Handoff antarkarakter, deformasi kompleks, model preferensi khusus, cabang cerita, editor timeline visual, solver dinamis lebih luas |
| Di luar rilis pertama | Adapter Unity, Unreal, Godot atau Babylon.js, pelatihan fondasi AI, retopologi otomatis penuh, jaminan semua GLB dapat diperbaiki, simulasi otot dan kain lengkap |

Target kualitas visual mengambil prinsip film dan game kelas atas. Kualitas akhir bergantung pada rig, aset, acting, cahaya, dan perangkat. Semua ambang di dokumen ini merupakan usulan pengujian sampai tersedia hasil lokal. Status aktual ada di [TAHAPAN.md](TAHAPAN.md).

## 2. Kontrak lintas proyek

**Unit penggunaan ulang adalah skill dan paket pemutar yang sama.** Penyesuaian proyek berada di manifest, profil dan adapter milik host. Saat menemukan proyek baru, agent membaca aturan lokal, memeriksa stack, menemukan sumber aset yang diizinkan dan menawarkan pemetaan sebelum menerapkan patch. Gunakan mode inspeksi bila profil belum cukup jelas. Jangan mengimpor asumsi dari proyek yang terakhir dibuka.

| Lapisan | Boleh memuat | Dilarang bergantung pada |
|---|---|---|
| Skill umum | Metode diagnosis, bahasa visual, pemilihan alat dan standar bukti | Lore, nama hero, gaya atau struktur folder suatu game |
| Runtime Three.js | Timeline, sampling, loader, player dan lifecycle | Global game, ID DOM tertentu, render loop tambahan tanpa izin host |
| Profil proyek | Satuan sumber, sumbu, locale, kebijakan aset, target kualitas dan preferensi | Data rahasia atau path absolut yang tidak bisa dipindah |
| Profil rig dan prop | Mapping semantik, rest pose, rentang gerak, ukuran dan anchor lokal | Asumsi semua rig memiliki tulang twist atau lima jari |
| Adapter host | Resolusi ID aset, kamera, clock, input, audio, event, restore dan dispose | Modifikasi kode inti untuk pindah dari game A ke game B |
| Hasil produksi | Klip, laporan dan revisi yang diberi namespace proyek dan hash input | Cache atau memori artistik proyek lain |

Contoh manifest konseptual untuk proyek baru. Semua jalur aset relatif terhadap lokasi manifest. Referensi adapter disediakan oleh host. Jangan menjalankan script arbitrer yang disebut dalam aset.

```json
{
  "schemaVersion": 1,
  "projectId": "workshop-demo",
  "runtime": "threejs",
  "assetRoot": "./assets/",
  "metersPerUnit": 1,
  "upAxis": "Y",
  "locale": "id-ID",
  "rigProfiles": {"hero-v01":"./profiles/actor.json"},
  "propProfiles": {"cup":"./profiles/cup.json"},
  "style": "restrained",
  "quality": {"targetFps":30,"maxInternalHeight":720},
  "hostAdapter": "workshop"
}
```

Urutan penerapan konfigurasi dari umum ke khusus ialah default aman, profil proyek, profil aktor atau prop, lalu override shot yang tercatat. Aturan keselamatan aset dan instruksi pemilik tetap berlaku. Saat berpindah proyek, lepas resource dan context lama, bersihkan event listener, muat profil baru dan ulangi validasi. Isolasi cache berdasarkan ID proyek, hash aset, versi profil dan versi evaluator. Jangan membagikan rekaman, preferensi atau label antarproyek tanpa keputusan eksplisit.

**Tes penerimaan portabilitas.** Jalankan dua host Three.js independen dengan versi paket identik, tanpa Zafu di jalur pencarian. Ubah rig, nama tulang, prop, bahasa, clock dan cara kontrol input. Pindahkan direktori salah satu host lalu ulangi. Perubahan kode inti demi mengakomodasi nama aset tertentu berarti tes gagal. Lihat [matriks host](TAHAPAN.md#matriks-portabilitas).

### Studi kasus opsional Zafu dan batas bukti

Rujukan berikut relatif terhadap checkout Zafu. Redscale harus dapat berjalan dengan fixture mandiri jika checkout Zafu tidak tersedia. Simpan referensi aset melalui konfigurasi lokal. Jangan memasukkan jalur mesin, aset privat atau dependensi game ke distribusi skill.

| Sumber yang diperiksa | Temuan | Konsekuensi |
|---|---|---|
| `story/build-campaign.cjs` | Memilih Wildkeeper v05, klip combat v04 terpisah dan pedang crystal runtime v01 | Catat hash ketiga input beserta versi kode adegan |
| `assets/characters/wildkeeper/runtime/wildkeeper-v05.glb` | Satu skin, delapan animasi bawaan, 18.544 vertex tubuh, 2.920 vertex mesh Hands, 30 sendi jari dengan bobot nonnol, tulang twist dan helper siku | Inspeksi jari per ruas memungkinkan. Perlu tes deformasi untuk membuktikan kualitas weight |
| `story/blade-style.js` | clasp menginterpolasi 15 sendi menuju pose fist. Pedang dipasang ke HandR dengan offset, ukuran 0,75. Klip combat memakai koreksi jari terpisah | Ukur pose setelah semua layer berjalan. Jangan mengasumsikan animasi di dalam GLB sama dengan animasi game |
| `story/face.js` dan `story/journey-actors.js` | Ada distribusi twist, reach dan pemeriksaan jarak titik pada beberapa adegan | Hindari menerapkan koreksi dua kali. Ukur juga permukaan kulit |
| `story/prison-rescue.js` | Pada aksi membuka kunci, bobot fist kanan menjadi 0,5 saat drive 0,5. Tangan kiri ikut mengejar gagang dan arah pedang berubah | Kandidat reproduksi pada fase masuk dan keluar. Bobot 0,5 tidak membuktikan jari terbuka 50% |
| `story/README.md` | Catatan Campaign V20 menyebut 56,4 dari 60 MB. Data laptop Intel UHD 720p berasal dari V18 bab 1–4 | Ukur ulang build yang dipakai. Jangan memindahkan hasil lama menjadi klaim FPS baru atau menganggap 60 MB berlaku bagi semua game |

**Aturan diagnosis.** Bedakan kesalahan animasi sumber, rest pose, retargeting, skin weight, posisi prop, blending, urutan evaluator dan frame pacing. Reproduksi satu per satu dengan mematikan layer pada salinan adegan. Jika tekukan terkendali sudah merusak kulit pada pose statis, laporkan kebutuhan perbaikan aset di Blender. Pertahankan master dan buat revisi terpisah jika pekerjaan tersebut diizinkan.

## 3. Pengalaman produksi

1. Kreator menyebut apa yang pemain ketahui sebelumnya, perubahan yang diinginkan, informasi yang ditahan, gaya, durasi dan kondisi kembali bermain. Bandingkan penyampaian sambil bermain dengan animatic sebelum memilih cara mengambil kontrol.
2. Agent menginventarisasi input, memeriksa kemampuan rig, mencatat keterbatasan dan memilih momen tersulit. Uji cuplikan pendek dengan kualitas akhir sebelum mengerjakan seluruh adegan.
3. Susun blocking, arah pandang, posisi tubuh dan objek. Tinjau pose utama dari kamera pemain serta sudut diagnostik. Jika target di luar jangkauan, ubah langkah atau bahu sebelum memaksa pergelangan.
4. Buat gerakan penghubung dan preview murah. Tonton satu kali dengan kecepatan normal tanpa overlay. Catat kapan sesuatu terasa aneh, baru gunakan data untuk menguji penyebabnya.
5. Periksa rentang mencurigakan dengan frame berurutan, slow motion 0,25×, tampilan samping dan close-up. Hubungkan setiap temuan ke aktor, prop, rentang waktu dan bukti.
6. Ajukan beberapa koreksi lokal yang mempertahankan niat. Render ulang dengan kamera, waktu, cahaya dan seed yang sama. Tolak kandidat yang memunculkan cacat baru.
7. Putar seluruh adegan, termasuk shot sebelum dan sesudahnya. Nilai A/B tanpa identitas versi. Jika penilaian tidak pasti, tampilkan dua kandidat dan jelaskan bagian yang perlu keputusan artistik.
8. Bake hasil terpilih, muat kembali di browser sasaran, verifikasi audio, gameplay, frame pacing serta hasil video jika diminta. Laporan memisahkan hasil terukur, penilaian visual, dan bagian yang belum diuji.

## 4. Arsitektur dan tanggung jawab

| Komponen | Tanggung jawab | Batas |
|---|---|---|
| Skill agen | Memilih alur, memahami maksud, membaca bukti, membuat hipotesis dan membandingkan hasil | Tidak mengubah hasil ukur atau menyatakan lolos tanpa bukti |
| Evaluator Three.js | Memuat GLB, menyusun timeline, menghasilkan pose final dan kamera pada waktu tertentu | Satu aturan evaluasi untuk produksi dan runtime |
| Alat inspeksi | Mengukur kontak, anatomi dan kelancaran, merender overlay, mengeluarkan laporan terstruktur | Ukuran yang tidak tersedia diberi status tidak terukur |
| Solver produksi | Mencari kandidat, menyimpan patch reversibel, menguji regresi dan bake | Tidak menimpa sumber atau dijalankan penuh setiap frame di browser |
| Runtime Three.js | Memakai renderer dan loop milik host, memainkan klip, audio, event dan transisi | Tidak memerlukan model AI, Python, Blender, atau paket diagnostik |
| Exporter | Mengevaluasi frame pada waktu tetap, menyusun gambar, audio dan video | Kualitas ekspor diuji terpisah dari FPS real-time |

Pilih Three.js ESM dengan versi yang dikunci saat eksperimen. Gunakan GLTFLoader dan AnimationMixer untuk sumber standar. Sediakan fungsi integrasi untuk gerakan prosedural game yang dihitung setelah mixer. Perbarui matriks dunia dan tulang sebelum membaca mesh. Untuk state yang bergantung pada frame sebelumnya, restore snapshot lalu evaluasi maju dengan langkah tetap. Seek langsung tidak boleh meninggalkan hasil IK atau event dari waktu sebelumnya.

**Urutan per sampel.** Waktu adegan → root dan klip dasar → blending dan acting → target interaksi → IK tubuh dan lengan → orientasi pergelangan dan jari → twist serta helper sesuai rig → transformasi dunia final → pengukuran dan render. Pada interaksi dua tangan, selesaikan tangan utama dan transformasi prop lebih dahulu, kemudian tangan pendukung dan pemeriksaan bersama. Catat urutan aktual host saat integrasi.

## 5. Kontrak adegan

Setiap adegan menyertakan lembar intent berisi keadaan masuk, perubahan yang dituju, fakta wajib, tafsir terbuka, waktu pengungkapan, jalur akses alternatif dan keadaan keluar. Kaitkan setiap momen ke shot, pelaku, aksi, suara atau teks dan respons yang diharapkan. Daftar prop dan target kontak boleh kosong. Lihat [contoh lengkap](riset-v02/uji.md).

Contoh data untuk fixture fiktif modul kontak P1. Nilai waktu merupakan contoh. Ini rancangan kontrak, belum menjadi API stabil.

```json
{
  "schemaVersion": 1,
  "sceneId": "cup-test",
  "durationSec": 18,
  "sampleHz": 60,
  "units": "m",
  "seed": 42,
  "intent": "Lift the cup cautiously and return it to the table.",
  "actors": [{"id":"hero","rig":"hero-v01"}],
  "props": [{"id":"cup","grip":"cup.handle"},{"id":"table"}],
  "shots": [
    {"camera":"wide","from":0,"to":4},
    {"camera":"hand","from":4,"to":7},
    {"camera":"medium","from":7,"to":18}
  ],
  "actions": [{
    "actor":"hero",
    "effector":"rightHand",
    "target":"cup.handle",
    "profile":"handle-grip",
    "avoid":["table","hero.torso"],
    "phases":[
      {"at":3,"state":"reach"},
      {"at":4.5,"state":"touch"},
      {"at":5,"state":"grasp"},
      {"at":5.4,"state":"lift"},
      {"at":11,"state":"place"},
      {"at":11.6,"state":"release"}
    ]
  }]
}
```

- Cocokkan ID dengan manifest versi aset, kamera, skeleton dan anchor. Validasi referensi, satuan, durasi positif, urutan fase, angka terbatas, dan interval shot tanpa celah atau kepemilikan ambigu sebelum render.
- Timeline memakai detik. Indeks frame mulai dari nol. Sampel frame i berada di i / sampleHz. Interval aktif berbentuk [awal, akhir). Terapkan keadaan terminal secara eksplisit pada waktu selesai.
- Pisahkan rencana intent, lintasan terhitung, patch koreksi, dan klip hasil bake. Simpan hash input dan parent revision agar patch lama tidak diaplikasikan pada rig atau ukuran prop yang berbeda.
- Satu pemilik transformasi benda setiap waktu. Saat transfer, pertahankan world transform dan simpan offset lokal. Saat meletakkan, pastikan ada penopang sebelum jari terbuka. Bedakan sentuhan, pegangan, dorongan dan benturan.
- Bedakan event persisten seperti kunci terbuka dari efek sesaat seperti bunyi benturan. Saat skip terapkan keadaan akhir yang seharusnya tepat sekali. Seek untuk inspeksi tidak boleh mengubah progres game.

### Antarmuka yang perlu diuji

| Operasi konseptual | Keluaran minimum |
|---|---|
| prepare, play, update, pause, resume, seek, skip, dispose | Status lifecycle, waktu, kamera, event, status pemuatan dan galat |
| inspectRig, samplePose, inspectContacts, inspectMotion | Profil rig, transformasi, jarak bertanda bila valid, perubahan antarwaktu dan temuan |
| renderPreview, renderMultiView, renderOverlay | Frame bertanda waktu, ID kamera, resolusi, versi aset dan mode |
| proposeRepair, applyPatch, compare, rollback | Perubahan terbatas rentang waktu, alasan, selisih metrik dan parent revision |
| bake, reload, exportVideo, profileRuntime | Klip, laporan kesetaraan, video bila dipilih, pengukuran browser |

## 6. Persyaratan fungsional

### FR00 · Tujuan adegan dan bukti pemahaman

Sebelum produksi, bandingkan versi tanpa interupsi dengan pengambilalihan kamera jika relevan. Uji animatic tanpa arahan. Catat pemahaman sebab, keputusan tokoh, informasi yang bocor dan orientasi sesudah adegan. Untuk adegan reflektif gunakan rentang tafsir yang disepakati. Periksa versi bisu dengan caption, teks panjang, replay dan skip. Gunakan [protokol penonton](riset-v02/uji.md) sebelum menilai detail teknis. Hasil teknis tidak menggantikan bukti pemahaman.

### FR01 · Pemetaan rig dan kelayakan aset

Baca node, hierarchy, skin, inverse bind, rest pose, skala, sumbu, bobot pengaruh dan klip. Petakan nama asli, nama setelah loader dan peran anatomi secara eksplisit. Hindari pencocokan nama kanan/kiri yang ambigu. Kalibrasi arah fleksi dan twist per karakter melalui pose uji, termasuk bahu, siku, ibu jari, pinggul, lutut dan kaki. Cek pengaruh tulang pada permukaan, rentang gerak, bobot tak valid dan deformasi ekstrem.

Jika tulang jari hilang, izinkan inspeksi telapak dan laporkan keterbatasan. Jika skeleton tidak dikenal, minta pemetaan atau gunakan mode inspeksi tanpa koreksi. Jangan mengarang sendi. Simpan profil berdasarkan versi rig dan uji kembali setelah retargeting atau perubahan skala.

### FR02 · Melihat dan mengukur hasil

Sediakan beauty render dari kamera pemain dan render diagnostik terpisah. Kamera inspeksi meliputi depan, samping, belakang, atas, tangan, kaki, dan sudut bebas. Overlay opsional meliputi ID berwarna, skeleton, sumbu sendi, batas gerak, lintasan, arah kecepatan, pose sebelumnya, arah tatapan, kontak dan area penetrasi. Beri legenda, timestamp dan skala.

Periksa semua sampel dengan tes murah. Gunakan pemeriksaan lebih rapat pada perubahan kontak, gerakan cepat dan interval dengan perubahan jarak besar. Jangan mengandalkan contact sheet yang melompati frame. Beri label cakupan jika ada rentang yang tidak diperiksa.

### FR03 · Kontak permukaan dan genggaman

1. Ambil posisi vertex setelah morph dan skinning lalu ubah dari lokal ke world space. Simpan indeks area telapak, ruas dan bantalan jari dari mesh acuan. Titik tulang hanya menjadi petunjuk awal.
2. Saring pasangan jauh menggunakan bounding box atau kapsul. Pakai bidang berbatas untuk meja dan kapsul atau silinder untuk gagang sederhana. Untuk bentuk kompleks gunakan BVH, pemeriksaan segitiga atau SDF yang telah divalidasi. Perbarui struktur yang bergantung pada deformasi.
3. Bedakan jarak permukaan terdekat dari kedalaman penetrasi. Pada mesh terbuka atau normal rusak, jangan menyimpulkan sisi dalam dari jarak tak bertanda. Pakai proxy terverifikasi atau laporkan ketidakpastian. Uji tepi meja dan celah antarjari.
4. Definisikan area wajib, opsional, dan terlarang untuk tiap jenis pegangan. Mulai dari flat palm dan power grip. Lanjutkan dengan handle grip, pinch, tripod, hook, spherical, support, dua tangan dan kontak manusia. Kontak jari dinilai dari area dan orientasi yang diharapkan, bukan jumlah vertex mentah.
5. Ukur penetrasi maksimum beserta durasinya, luas atau persentase area target yang bersentuhan, jarak ibu jari, perubahan posisi tangan relatif terhadap benda dan urutan touch–grasp–lift. Saat regrip disengaja, izinkan perubahan hanya pada rentang yang ditandai.
6. Gunakan toleransi terpisah untuk kulit lunak, lengan terhadap meja, sol kaki dan bilah. Nilai 2 mm dari ContactOpt hanya titik pembanding eksperimen. Kalibrasi dengan ukuran aset, kepadatan mesh dan peninjauan visual. Jangan melegalkan tembus yang terlihat.

### FR04 · Anatomi dan gerak sepanjang waktu

Ukur perubahan rotasi relatif terhadap rest pose, sudut siku dan arah pole, pemisahan swing dan twist, panjang rantai, kecepatan sudut, akselerasi, jerk dan kontinuitas root. Samakan tanda quaternion sebelum menghitung selisih. Nyatakan satuan dan laju sampel. Evaluasi foot sliding hanya ketika kaki seharusnya menumpu. Periksa pusat berat secara heuristik bersama pose dan dukungan lantai. Jangan mengklaim simulasi biomekanik.

Periksa mata, kepala, bahu, pinggang, berat benda, anticipation, follow-through, overlap, napas, kedipan dan respons pendengar. Pertahankan pincang, getaran, exaggeration, gerak mendadak saat benturan, atau penahanan pose yang sesuai brief. Catat pengecualian per aktor dan interval beserta alasan.

### FR05 · Koreksi otomatis dan pemulihan

| Temuan | Uji pembeda | Tindakan kandidat |
|---|---|---|
| HAND_PENETRATION | Bandingkan jalur telapak dan titik kulit terhadap batas meja | Naikkan jalur mendekat, sesuaikan target akhir dan sudut telapak |
| EMPTY_GRIP / GRIP_SLIDE | Gerakkan prop dan ukur kontak di ruang lokal gagang | Perbaiki anchor, oposisi ibu jari, curl tiap ruas dan penguncian offset |
| WRIST_TWIST / ELBOW_FLIP | Periksa sumbu lokal, riwayat pole dan layer helper | Pertahankan arah siku, distribusikan twist tanpa menggandakannya |
| UNREACHABLE_TARGET | Bandingkan jangkauan dan batas sendi dengan posisi objek | Geser bahu, condongkan tubuh atau tambah langkah dengan persetujuan perubahan blocking |
| FOOT_SLIDE / FLOATING_PROP | Konfirmasi fase tumpuan dan bidang penopang | Foot lock, koreksi root atau waktu transfer kepemilikan |
| EARLY_LIFT / POSE_POP | Periksa waktu attachment, blend dan frame di kedua sisi cut | Ubah timing, pertahankan transformasi dunia, perbaiki interpolasi |
| SKIN_COLLAPSE | Bandingkan pose tulang dan permukaan pada tekukan uji | Pisahkan kasus weight/rig untuk revisi sumber |
| GAZE_MISMATCH | Bandingkan target cerita dengan arah mata dan kepala | Perbaiki timing pandang dan reaksi tubuh |

Mulai dari kandidat asli dan alternatif kecil dengan seed tetap. Gunakan IK dua ruas untuk lengan dan kaki, evaluasi CCD atau FABRIK bila rantai memerlukannya. Cari solusi sepanjang jendela waktu yang mencakup masuk, tahan dan keluar. Minimalkan selisih kontak, penetrasi, pelanggaran sendi, drift, ketidakmulusan dan deviasi dari acting asli. Tolak pelanggaran kritis sebelum membandingkan skor. Variasikan titik awal agar pencarian tidak terjebak.

Untuk pilot, batasi tiga putaran revisi otomatis per temuan. Hentikan lebih awal bila tidak ada kemajuan atau target tidak mungkin. Simpan kandidat terbaik yang lolos, pulihkan baseline jika semuanya gagal dan tandai masalah terbuka. Perubahan kamera untuk menyembunyikan cacat, memperpendek shot tanpa alasan cerita, dan perubahan metrik agar tes lolos dilarang.

### FR06 · Naturalitas dan pemilihan kandidat

Gunakan empat pemeriksaan terpisah. Pemeriksa fisik menguji kontak dan anatomi. Pemeriksa gerak menilai koordinasi tubuh dan waktu. Pemeriksa visual menonton hasil dari kamera game. Pemeriksa artistik menilai apakah tindakan dan emosi terbaca. Satu agent dapat bekerja dalam tahap terpisah dengan laporan independen. Jangan mewajibkan orkestrasi banyak agent untuk setiap revisi.

MotionCritic opsional saat produksi. Petakan ke 24 sendi SMPL dan root translation setelah menyamakan rest pose, orientasi, sampling dan skala. Verifikasi retarget dengan klip kontrol. Gunakan skor relatif pada kandidat tindakan yang sama. Uji jendela bertumpang tindih untuk menemukan bagian mencurigakan. Skor klip tidak mengidentifikasi penyebab per frame dan tidak mengukur jari, gagang, wajah atau kamera. Bila model tidak kompatibel, pertahankan pemeriksaan geometri dan penilaian A/B manusia.

### FR07 · Sutradara, kamera dan audio

Setiap shot mencatat subjek, informasi baru, emosi, titik perhatian dan alasan cut. Sediakan cut, hold, follow, orbit, dolly, pan, perubahan FOV, target bergerak dan blend ke kamera gameplay. Periksa garis aksi, eyeline, arah layar, kontinuitas pose dan properti, clipping, occlusion, siluet, exposure, kontras wajah, bayangan kontak dan fokus. Tonton tanpa audio untuk menguji keterbacaan visual, kemudian dengan dialog, ambience, langkah, benturan dan musik berizin.

Sinkronkan cue terhadap jam adegan. Periksa ucapan, subtitle, viseme bila tersedia, serta reaksi pendengar. Jika rig hanya punya rahang, nyatakan batas ekspresi. Pilih bahasa dari host. Ketentuan bahasa Inggris Zafu hanya berlaku di proyek tersebut. Sediakan subtitle dan opsi pengurangan camera shake.

### FR08 · Runtime browser dan transisi

Gunakan satu renderer milik host dan satu jam otoritatif. Preload aset shot berikutnya sebelum trigger, siapkan shader, tekstur dan audio. Hindari decode besar tepat saat cut. Pulihkan kamera, input, UI, audio, state gameplay dan resource milik cutscene saat selesai, skip, gagal atau dibatalkan. Jangan membuang resource bersama milik host. Uji tab tersembunyi, resize, audio belum diizinkan, asset gagal dimuat dan pemutaran berulang. Sediakan fallback aman untuk melanjutkan game bila adegan gagal.

### FR09 · Video dan bake

Dukung real-time untuk kondisi dunia dinamis, ekspor offline untuk video tetap, dan hybrid bila ukuran, transisi dan kontinuitas kostum memungkinkan. Bake transformasi lokal, root, prop, kamera dan cue yang diperlukan. Uji hasil setelah kompresi dan pemuatan ulang. Hindari menerapkan solver di atas klip yang sudah dibake.

Untuk video gunakan waktu tetap per frame, preroll efek temporal dan reset riwayat saat camera cut. Contoh 60 detik pada 30 fps menghasilkan 1.800 frame. Render ke urutan gambar atau encoder yang mendukung langkah manual. Uji antialiasing, motion blur, depth of field, tone mapping dan warna dengan frame acuan. Susun audio terhadap timestamp yang sama. Periksa hasil decode, durasi, frame hilang, sinkronisasi dan perpindahan kembali ke gameplay. Ekspor 1080p30 menjadi target pilot, terpisah dari resolusi game.

## 7. Skill dan standar kerja agent

Gunakan satu SKILL.md ringkas sebagai penunjuk alur. Metadata menjelaskan kapan skill aktif, termasuk permintaan memperbaiki interaksi GLB, menyutradarai adegan dan menguji pemutaran Three.js. Pertanyaan harga aset atau pembuatan ikon statis tidak perlu memicu workflow cutscene. Bedakan mode riset, inspeksi tanpa perubahan, koreksi, produksi dan ekspor. Jangan mengedit aset pada permintaan audit saja.

| Lokasi usulan di repo | Isi |
|---|---|
| `SKILL.md`, `agents/openai.yaml` | Tujuan, pemicu, batas tindakan, pemilihan alat dan bukti selesai |
| `references/directing/`, `references/animation/`, `references/quality/` | Acting, shot, contoh keputusan artistik dan rubrik |
| `references/anatomy/`, `references/grasping/`, `references/threejs/` | Pemetaan rig, profil kontak, versi Three.js dan keterbatasan |
| `engine/threejs/` | Pemutar, pengatur waktu, integrasi host dan pembaca hasil bake |
| `scripts/inspection/`, `scripts/repair/`, `scripts/render/` | Perhitungan terulang, solver dan penghasil bukti visual |
| `scripts/evaluation/`, `evals/`, `benchmarks/` | Pemeriksa deterministik, prompt, kunci evaluasi terpisah dan laporan |
| `examples/`, `assets/` | Fixture kecil orisinal atau berlisensi jelas. Video besar dan hasil tiap run disimpan di luar paket skill |

Muat referensi sesuai kebutuhan. Pisahkan aturan keras dari preferensi yang dapat berubah. Simpan keputusan kreator hanya jika diterima, beserta scene, alasan, gaya dan cakupannya. Jangan menjadikan satu pilihan sebagai standar seluruh karakter. Perubahan skill melalui evaluasi dan review terpisah. Skill tidak boleh mengubah kunci benchmark ketika menyelesaikan tugas.

## 8. Bukti, penilaian dan persetujuan

Setiap run memperoleh ID unik. Manifest mencatat jenis tugas, hash input dan patch, seed, kamera, timeline, unit, profil rig, versi Three.js, browser, perangkat, resolusi internal, model bila digunakan dan waktu produksi. Setiap temuan berisi ID, tingkat keparahan, frame awal/akhir, nilai dan satuan, ambang, screenshot atau klip, hipotesis, uji pembeda, hasil revisi dan risiko tersisa. Jangan menyimpan credential atau aset privat ke log publik.

| Keparahan | Contoh | Keputusan |
|---|---|---|
| Kritis | Tubuh tembus meja secara jelas, sendi mustahil, teleport, state gameplay rusak | Blokir persetujuan |
| Mayor | Genggaman terlepas, slip saat menopang, pop saat cut, audio meleset | Revisi atau dokumentasikan keputusan kreator sebelum rilis |
| Minor | Gerak sekunder kurang, siluet sesaat kurang jelas | Urutkan menurut dampak shot |
| Belum terverifikasi | Mesh tidak valid, rig tidak dikenal, perangkat tidak tersedia | Catat keterbatasan. Jangan dianggap lolos |

Rubrik pembanding awal untuk kandidat yang sudah lolos syarat kritis menggunakan anatomi 15%, kontak 20%, naturalitas 15%, acting 15%, kamera 10%, lighting 10%, continuity 5%, audio 5% dan performa 5%. Nilai tiap dimensi 1–5 dengan contoh jangkar. Nilai 1 merusak pembacaan aksi, 3 terbaca tetapi masih mengganggu, 5 meyakinkan sepanjang shot. Abaikan dimensi yang memang tidak relevan dan normalisasi bobot tersisa. Bukti wajib yang hilang tidak boleh dihapus dari penilaian. Target performa dan ketiadaan cacat kritis tetap syarat terpisah.

## 9. Mutu dan performa

### Target penelitian sebelum kalibrasi

| Ukuran | Sasaran | Cara menghitung |
|---|---:|---|
| Recall cacat fisik serius | ≥95% | Insiden serius berlabel yang ditemukan dibagi semua insiden serius berlabel |
| False positive rate | ≤5% | Jendela kontrol bersih yang salah ditandai dibagi semua jendela kontrol bersih |
| Koreksi berhasil | ≥85% | Kasus layak koreksi yang lolos tanpa regresi dibagi semua kasus layak, termasuk yang tidak terdeteksi |
| Regresi | ≤5% | Kandidat terpilih dengan cacat baru dibagi semua kandidat terpilih yang diuji ulang |
| Preferensi manusia | ≥80% | Suara menang terhadap baseline dibagi semua suara sah termasuk seri. Laporkan seri dan kalah terpisah |
| Sinkronisasi video | ≤1 frame | Selisih cue uji terhadap frame target pada hasil decode |

Pencocokan insiden harus sama jenis, aktor, dan prop, dengan irisan interval minimal 50% dari gabungan durasi. Untuk cacat satu frame gunakan toleransi satu sampel. Cocokkan satu lawan satu dan laporkan duplikat. Kunci aturan sebelum tes. Pisahkan set kalibrasi dan uji tertahan berdasarkan rig, prop atau adegan. Laporkan pembilang, penyebut dan interval kepercayaan. Tiga puluh skenario awal berfungsi sebagai uji eksplorasi. Sampel kecil belum membuktikan pencapaian target populasi.

### Anggaran pemutaran

| Profil awal | Target | Anggaran per frame | Titik awal |
|---|---:|---:|---|
| Laptop iGPU sekelas Intel UHD | 30 fps | 33,33 ms | 1280×720 internal, bayangan terbatas |
| Laptop menengah | 60 fps | 16,67 ms | 1280×720, uji tambahan 1080p |
| PC gaming | ≥60 fps | ≤16,67 ms | 1920×1080 |
| Android menengah | 30 fps | 33,33 ms | Uji 960×540 lalu 720p, catat panas dan skala aktual |

Ukur durasi antarframe yang disajikan, bukan hanya kecepatan update JS. Usulan pilot pada layar 60 Hz dengan pacing sesuai profil adalah median mendekati anggaran, p95 ≤1,1 kali anggaran, p99 ≤2 kali anggaran, dan nol jeda ≥100 ms selama cutscene setelah siap. Catat FPS efektif, p50/p95/p99, frame terlewat, durasi trigger ke frame pertama, biaya CPU/GPU bila tersedia, draw calls, triangle, tekstur, ukuran transfer dan residu resource. Pisahkan startup dingin dari pemutaran hangat. Hindari menafsirkan software renderer sebagai GPU target.

Urutan optimasi yang diuji berdasarkan profil bottleneck meliputi pemuatan bertahap, kompresi aset, bake animasi dan cahaya, pengurangan material, instancing, LOD luar fokus, culling konservatif, pembatasan pixel ratio dan resolusi dinamis dengan hysteresis. Hindari pergantian LOD tangan/wajah ketika close-up. Bandingkan kualitas setelah optimasi. Ukur ulang anggaran tiap host dan ukuran video sebelum memilih distribusi hybrid.

## 10. Demonstrasi penerimaan

- **Jalur putus dan Suara di balik pintu · MVP.** Uji orientasi setelah rute berubah dan keraguan pendengar tanpa membocorkan identitas. Simpan jawaban penonton, revisi A/B dan bukti kontrol pulih. Gunakan Kursi kosong sebagai studi tambahan adegan tanpa tujuan navigasi.
- **Hand and Table.** Tangan mendekati meja, telapak bertumpu lalu terangkat. Uji permukaan, tepi meja, siku, dan benturan singkat. Uji modul kontak P1.
- **The Cup Test, P1, 15–20 detik.** Berjalan, berhenti, melihat, meraih, mengangkat, minum, meletakkan dan pergi. Tinjau genggaman, kontak bibir, urutan lepas, gerak kaki dan kamera. Gunakan cangkir tanpa gagang untuk tahap silinder lalu varian bergagang.
- **Interaksi dua tangan.** Uji alat berat pada host mandiri. Sebagai pembanding opsional gunakan Zafu Prison Rescue. Bandingkan gerakan dua tangan, rotasi pedang dan momen mengenai kunci. Buktikan kondisi sebelum dan sesudah dalam game termasuk berakhirnya aksi. Jika laporan cacat tidak dapat direproduksi, simpan sebagai kontrol dan buat injeksi cacat pada fixture terpisah.
- **Reveal makhluk besar, konsep 45 detik.** 0–5 detik lokasi, 5–10 tracking, 10–15 reaksi, 15–20 mata menyala, 20–27 makhluk bangkit, 27–32 karakter mundur, 32–38 senjata terangkat, 38–42 benturan, 42–45 transisi gameplay. Gunakan untuk menilai skala, bobot, reaksi, efek dan frame pacing setelah interaksi dasar stabil.

## 11. Risiko dan keputusan terbuka

| Risiko atau keputusan | Respons dan bukti penutup |
|---|---|
| Rig stylized berbeda dari anatomi manusia | Profil per rig, uji pose ekstrem dan review animator. Jangan paksakan batas manusia pada karakter nonhumanoid |
| Model AI tidak melihat cacat singkat | Sampling adaptif, jejak lintasan, klip berurutan dan tes cacat satu frame |
| Optimasi lokal membuat tangan bergetar | Koreksi per interval, regularisasi temporal, beberapa titik awal, uji batas dan rollback |
| Pengukuran kontak salah pada mesh terbuka | Proxy berukuran diketahui dan uji kontrol terhadap geometri sederhana |
| Skor menjadi tujuan tunggal | Pisahkan syarat wajib dari preferensi. Uji A/B buta dan pertahankan kontrol gerak disengaja |
| Dependensi model berat atau lisensi terbatas | Dahulukan solver geometris. Tinjau kode, bobot, data, MANO/SMPL, aset dan hak distribusi secara terpisah |
| Batas ukuran dan kemampuan perangkat belum pasti | Tetapkan perangkat referensi, versi browser dan ukuran baseline pada tahap T01 |
| Aset perlu dikirim ke model eksternal | Gunakan pemrosesan lokal sebagai jalur awal. Tetapkan hak penggunaan dan persetujuan sebelum transfer |

## 12. Referensi

Daftar berikut membedakan hasil riset eksternal dari target Redscale. Paper dan dokumentasi telah ditelaah. Integrasi model, implementasi internal yang tidak dapat diakses dan hasil benchmark lokal belum diverifikasi.

| Sumber | Temuan yang diadopsi dan batasnya |
|---|---|
| [Blender Procedural Animation Skill](https://github.com/remi-kailli/blender-procedural-animation-skill) | Pose utama, pemeriksa independen, bukti kontak, mulai dari momen tersulit dan iterasi terbatas. Contoh karakter masih sederhana |
| [ArtiMo](https://github.com/Zou-2004/ArtiMo) · [Demo](https://zou-2004.github.io/ArtiMo/) · [Paper](https://arxiv.org/abs/2608.20699) | Identifikasi bagian, hubungan sebab-akibat, rencana terstruktur, petunjuk lintasan dan critic–actor. Fokus aslinya benda bersendi URDF |
| [ContactOpt](https://github.com/facebookresearch/ContactOpt) · [Paper](https://arxiv.org/pdf/2104.07267) | DeepContact memprediksi target kontak, DiffContact mengukur pose aktual dengan kapsul virtual. Optimasi MANO memakai beberapa titik awal. Pada HO-3D tabel 2, volume irisan rata-rata turun dari 15,3 menjadi 6,0 cm³ dan preferensi visual 85,2%. Hasil penelitian ini tidak mengukur GLB Zafu |
| [MotionCritic](https://github.com/ou524u/MotionCritic) · [Paper](https://arxiv.org/pdf/2407.02272) | MotionPercept berisi 52.563 pasangan preferensi. DSTformer menghasilkan skor relatif dengan pembelajaran Bradley–Terry. Akurasi pasangan MDM 85,07% dan FLAME 81,43%. Redscale perlu kalibrasi sendiri |
| [GRAB](https://arxiv.org/abs/2008.11200) · [MotionFix](https://arxiv.org/abs/2408.00712) · [TOMATO](https://proceedings.iclr.cc/paper_files/paper/2025/hash/16ba99f25a235f1100a4014d71d34ad8-Abstract-Conference.html) | Interaksi seluruh tubuh, perubahan gerak terarah, serta keterbatasan model visual pada penalaran temporal |
| [Cutscene Agent](https://github.com/KuaishouGameMind/cutscene_agent) · [Kimodo](https://github.com/nv-tlabs/kimodo) · [Video2Mocap](https://github.com/freddysae0/video2mocap) | Orkestrasi cutscene Unreal, constraint cleanup dan koreksi terstruktur. Bahan perbandingan, dependensi opsional |
| [Three.js Mesh](https://threejs.org/docs/pages/Mesh.html) · [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer) · [CCDIKSolver](https://threejs.org/docs/pages/CCDIKSolver.html) · [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | Sampling vertex, waktu animasi, inverse kinematics dan percepatan kueri spasial |
| [Foot locking](https://theorangeduck.com/page/inverse-kinematics-foot-locking) · [Theatre.js](https://www.theatrejs.com/docs/latest/getting-started/with-three-js) · [Sequencer](https://dev.epicgames.com/documentation/unreal-engine/creating-camera-cuts-using-sequencer-in-unreal-engine) | Kaki menapak, desain timeline dan perpindahan kamera |
| [Canvas Record](https://github.com/dmnsgn/canvas-record) · [Movie Render Queue](https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematic-rendering-image-quality-settings-in-unreal-engine) · [Epic Games](https://www.unrealengine.com/tech-blog/explore-the-real-time-pipeline-behind-fortnite-s-trailer) | Ekspor per langkah, sampling spasial/temporal dan produksi real-time |
| [OpenAI Skill Creator](https://github.com/openai/skills/blob/main/skills/.system/skill-creator/SKILL.md) · [OpenAI Evals](https://developers.openai.com/blog/eval-skills) · [Panduan penulisan](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) | Pemicu spesifik, konteks seperlunya, jejak eksekusi, artefak dan rubrik |
| [Anthropic Skill Creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · [Agent Skills](https://agentskills.io/specification) · [Superpowers](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) | Baseline tanpa skill, pembandingan buta, pemuatan progresif dan pengujian di bawah tekanan |

### Referensi tontonan

| Tontonan | Hal yang diamati |
|---|---|
| [Kena — pertemuan dengan Beni dan Saiya](https://www.youtube.com/watch?v=ZTByfce46SI) | Acting, tatapan dan respons pendengar |
| [Ghost of Tsushima — opening](https://www.youtube.com/watch?v=6X7-Pv9QkJU) | Tracking, lingkungan dan waktu judul |
| [Breath of the Wild — opening](https://www.youtube.com/watch?v=G8DNpB_k4CM) | Reveal dunia dan komposisi ruang |
| [Shadow of the Colossus — intro](https://www.youtube.com/watch?v=6HlnYB615qI) | Skala boss dan sudut rendah |
| [God of War — director commentary](https://www.youtube.com/watch?v=DNik2-yUhjU) | Koreografi dan perpindahan kontrol |
| [A Long Expected Party](https://mengto.github.io/a-long-expected-party/) · [Littlest Tokyo](https://threejs.org/examples/webgl_animation_keyframes.html) | Contoh yang berjalan di browser. Ukur performa Redscale pada adegan sendiri |

Gunakan referensi untuk mempelajari teknik. Buat adegan dan aset orisinal atau gunakan materi yang hak penggunaannya telah diverifikasi.
