# Membaca tubuh dan tangan

Tujuan pedoman ini adalah diagnosis visual animasi. Ini bukan standar klinis atau batas sendi universal. Istilah “normal” selalu terikat rig, tugas, karakter, usia visual dan gaya. Catat asumsi gerakan yang disengaja sebelum mengukur.

## Dari literatur ke pemeriksaan

| Bukti | Arti untuk animasi | Batas kesimpulan |
|---|---|---|
| [Ulasan gerak kompleks bahu](https://pmc.ncbi.nlm.nih.gov/articles/PMC10078813/) membahas kontribusi beberapa persendian dan keragaman teknik pengukuran | Saat lengan naik, cek clavicle, bahu, dada serta orientasi belikat yang tersedia pada rig | Jangan menetapkan rasio bahu terhadap skapula yang sama sepanjang gerak atau menuntut bone yang tidak tersedia |
| [Kinematika pergelangan dan lengan bawah dalam aktivitas harian](https://pubmed.ncbi.nlm.nih.gov/36127238/) dan [pronasi serta supinasi](https://pubmed.ncbi.nlm.nih.gov/11280154/) | Bedakan putaran lengan bawah dari fleksi dan deviasi pergelangan. Uji arah telapak terhadap prop | Rotasi lokal bone Hand tidak identik dengan sudut anatomis. Basis dan twist helper tiap rig berbeda |
| [Pola gerakan tangan saat meraih](https://pmc.ncbi.nlm.nih.gov/articles/PMC6757566/) | Amati pembukaan jari selama pendekatan lalu penyesuaian menjelang kontak. Bandingkan dua ukuran benda dengan tujuan sama | Waktu pembukaan maksimum bervariasi. Jangan menyalin persentase waktu satu klip ke seluruh aksi |
| [Penyesuaian postur sebelum mengangkat beban](https://pubmed.ncbi.nlm.nih.gov/11378424/) | Tonton fase turun dan persiapan sebelum kotak naik. Hubungkan pinggul, lutut, jarak beban dan tumpuan | Proyeksi panggul tidak sama dengan pusat massa. Satu frame tidak membuktikan keseimbangan dinamis |
| [Feix dkk., GRASP Taxonomy](https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf) | Pilih pola kontak dari tujuan, oposisi, peran ibu jari dan kelompok jari. Bedakan dukungan, penjepitan dan pembungkusan | Sepuluh profil proyek adalah penyederhanaan operasional. Sentuhan manusia dan dua tangan membutuhkan logika tambahan |
| [ContactOpt](https://arxiv.org/abs/2104.07267) | Pisahkan kontak yang diinginkan dari kontak yang terjadi. Cari beberapa kandidat, ukur pada kedua permukaan, penalti penetrasi dalam | Optimasi MANO untuk pose tidak membuktikan urutan temporal GLB. Toleransi penelitian 2 mm bukan izin tembus meja |
| [MotionCritic](https://arxiv.org/abs/2407.02272) | Gunakan urutan preferensi pada pasangan dengan tugas dan rig yang setara | Skor skeleton tidak memuat permukaan prop dan jari terperinci. Jangan menetapkan ambang lolos grip dari skor model |
| [GRAB](https://arxiv.org/abs/2008.11200) | Nilai pendekatan seluruh tubuh, tujuan interaksi, perubahan kontak dan pelepasan bersama-sama | Referensi penelitian saja. Tidak ada dataset atau model manusia pihak ketiga dari paper ini di paket |

## Kalibrasi sebelum koreksi

1. Periksa node yang dipakai skin, bind matrix, rest pose, skala dan arah hadap. Tentukan kiri/kanan dari aktor. Cek refleksi skala, rantai dengan parent nonuniform, basis lokal dan rotasi bawaan. Simpan hash aset beserta profilnya.
2. Bekukan animasi dan gerakkan satu derajat kebebasan dalam langkah kecil dua arah pada salinan. Pantau telapak, siku dan vertex dengan pengaruh terbesar. Arah rotasi yang benar menutup ruas ke sisi telapak, tanpa melipat punggung tangan. Batalkan setelah uji. Jangan mengubah master.
3. Bentuk basis telapak dari wrist, pangkal telunjuk dan kelingking. Verifikasi normal di kedua tangan pada gambar, karena tanda hasil cross product bergantung pada urutan titik. Jika tiga titik hampir segaris gunakan basis acuan rig. Jika pangkal tak tersedia, hanya uji posisi telapak.
4. Rekam rentang kerja per tugas dari pose yang disetujui. Sisihkan klip lain untuk verifikasi. Gunakan pelanggaran rentang sebagai sinyal pemeriksaan sampai batas keras benar-benar tervalidasi. Saat mendekati lengan lurus, stabilkan arah siku dengan pole sebelumnya. Jangan memanjangkan tulang untuk menutup gap.
5. Ukur sesudah mixer, IK, twist, morph dan pembaruan transform. Three.js [getVertexPosition](https://threejs.org/docs/pages/Mesh.html) memberi koordinat lokal terdeformasi. Terapkan matrixWorld sekali lalu ubah ke ruang prop. Untuk mesh terbuka gunakan bidang atau proxy terukur. Jarak terdekat tanpa tanda tidak membuktikan penetrasi.
6. Uji kontak ketika bergerak searah dan melawan arah kamera. Gunakan inspeksi rapat di interval cepat. Jangan menilai gangguan durasi pendek dari empat screenshot berjauhan.

## Protokol per bagian tubuh

| Gejala | Hipotesis dan pembeda | Koreksi paling lokal | Regresi yang dicek |
|---|---|---|---|
| Bahu naik ke telinga | Target di luar jangkauan atau rest pose salah. Uji tangan lebih dekat | Ubah jalur, clavicle atau langkah bila brief mengizinkan | Leher, siluet dan tumpuan kaki |
| Siku membalik ketika meraih | Pole sejajar garis bahu–tangan. Bandingkan bidang tekuk antarframe | Pertahankan bidang acuan dan blend keluar dari singularitas | Bahu dan lintasan pergelangan |
| Telapak terbalik | Sumbu twist salah, parent mirrored atau helper diterapkan dua kali | Nonaktifkan satu layer pada salinan, pisahkan swing dan twist relatif rest pose | Volume kulit lengan dan arah ibu jari |
| Kulit remuk saat skeleton wajar | Weight atau inverse bind keliru. Uji satu bone tanpa mixer | Tandai perbaikan sumber. Jangan menutupi dengan kamera | Sisi pasangan dan klip lain |
| Jari melayang | Anchor salah, target terlalu kecil, atau bone tanpa bobot | Posisikan telapak, bentuk oposisi ibu jari, sesuaikan tiap ruas | Celah prop dan tembus jari lain |
| Gerakan seperti robot | Semua bagian mulai dan berhenti serempak | Sesuaikan urutan dorongan dan follow-through menurut tujuan | Jangan menggeser momen benturan |
| Kaki bergeser | Root motion ganda, beda skala atau salah fase stance | Kunci kontak hanya pada fase tumpuan, lepaskan saat toe-off | Panjang langkah, lutut dan pijakan berikut |
| Benda terasa tanpa bobot | Tidak ada persiapan atau pemulihan. Tinjau jarak benda dari badan | Ubah persiapan, lintasan dan settling. Pertahankan timing naratif | Kontak, pusat beban visual, gerak tertunda |

## Urutan pemeriksaan kontak

**Mendekat → membentuk tangan → menyentuh → mengunci → membawa → menopang kembali → melepaskan.** Aksi dorong dan sentuh tidak wajib mengunci. Gerakan melepas di udara dapat benar untuk lemparan. Beri label berbeda sebelum menilai.

| Ukuran | Metode | Kondisi gagal yang perlu diinvestigasi |
|---|---|---|
| Kedalaman | Untuk bidang terbatas hitung jarak bertanda sepanjang normal hanya di dalam batas. Simpan nilai terburuk dan durasi | Seluruh tangan berada di luar tepi tetapi dilaporkan menembus bidang tak terbatas |
| Cakupan kontak | Kelompokkan telapak dan ruas. Ukur proporsi luas atau sampel berbobot luas per zona, tampilkan zona yang sama sekali tidak tersentuh | Kepadatan vertex tinggi memberi skor bagus meski ibu jari kosong |
| Drift | Bandingkan transform relatif inverse(propWorld) × handWorld terhadap frame lock. Laporkan mm dan derajat, kecualikan regrip | Prop ikut teleport atau bergeser saat kedua tangan seharusnya stabil |
| Rotasi | Untuk quaternion ternormalisasi pakai 2 acos(clamp(abs(dot(q0,q1)),0,1)). Bagi dengan delta waktu untuk kecepatan | Tanda quaternion berubah tetapi pose sama. Jangan laporkan flip palsu |
| Tumpuan | Bedakan tumit, bagian depan kaki, fase roll dan swing. Ukur dalam ruang penopang jika lantai bergerak | Kaki benar pada platform berjalan ditandai slip di koordinat dunia |
| Kontinuitas | Catat onset, puncak, durasi dan recovery. Ukur dengan sampling sama setelah retarget dan bake | Satu frame rusak hilang dari skor rata-rata |

## Referensi lokal dan latihan

Buka [viewer](review.html), pilih kecepatan 0,25× lalu jeda. Satu putaran tanpa skeleton, satu dengan overlay. Pindah antara sisi aktor, depan dan atas. Ambil timestamp berdasarkan klip yang dimuat, jangan menganggap detik yang sama merepresentasikan fase sama pada varian lain.

- Rocketbox **drink** pada 5,71 detik untuk memeriksa telapak kanan dekat wajah. Tinjau bibir dan siluet jari dari samping. Tidak ada gelas, jadi kontak belum dapat diputuskan.
- KinemIQ **Action_pick_up_from_a_table** sekitar 0,38 detik untuk melihat perubahan jari dan pergelangan. Tinjau kedua tangan karena tangan utama berbeda antaraksi.
- ACCAD **PickUpBox** sekitar 3,01 detik sebagai kontrol. Tinjau kedua lutut dan siku. Rig tanpa jari harus menghasilkan status tidak didukung untuk curl.
- Bandingkan **phone_text**, **newspaper**, **work_table**, **Block_with_the_sword**, dan **Walk_carrying** untuk membedakan pegangan, kontak berulang dan koordinasi dua sisi. Semua ini referensi gerak. Posisi prop acuan dan jendela kontak berlabel dibuat pada T01.

Lihat [profil pegangan](grasp-profiles.json) untuk zona prioritas dan [bukti visual](proof.jpg) untuk contoh sudut. Profil tidak menetapkan sudut paksa, ukuran benda atau ambang universal.