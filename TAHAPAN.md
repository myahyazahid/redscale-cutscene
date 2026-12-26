# Redscale Cutscene — Tahapan pengerjaan

**Versi 0.1 · 26 Desember 2026 · Three.js untuk game browser**

[PRD](PRD.md) · [Benchmark 30 skenario](#benchmark-30-skenario) · [Protokol evaluasi](#protokol-evaluasi) · [Checklist rilis](#checklist-rilis)

## Status dan urutan keputusan

**Selesai pada tahap riset:** perbandingan referensi, telaah metode 3D dan evaluasi skill, inspeksi statis struktur Wildkeeper v05, pembacaan beberapa modul Zafu, rancangan PRD dan roadmap. **Belum dilakukan:** implementasi runtime, pemasangan skill, pengujian model, reproduksi visual bug, revisi GLB atau benchmark pada GPU nyata.

Urutan berikut berbasis bukti. Estimasi kalender menunggu data T01–T03 mengenai perangkat, biaya render, kompatibilitas rig dan waktu inspeksi. Setiap tahap hanya ditandai selesai setelah bukti pemeriksaan tersimpan. Catat ID run dan temuan terbuka saat memperbarui status.

| Milestone | Tahap | Hasil yang bisa ditinjau | Syarat maju |
|---|---|---|---|
| M0 · Baseline | T01–T02 | Adegan kontrol bisa diputar dan diulang | Hasil pengukuran stabil, input teridentifikasi |
| M1 · Inspeksi | T03–T05 | Agent menunjukkan frame dan penyebab potensial | Mendeteksi kasus rusak dan membiarkan kontrol bersih |
| M2 · MVP | T06–T08 | Koreksi tangan dan demonstrasi cangkir sederhana | A/B, rollback dan hasil bake tervalidasi |
| M3 · Pilot lintas proyek | T09–T11 | Prop dua tangan, dialog, kamera dan pemulihan gameplay | Action continuity dan waktu frame memenuhi profil yang diuji |
| M4 · Kandidat rilis | T12–T14 | Video, skill teruji, laporan benchmark dan paket Three.js | Bukti rilis lengkap dan keterbatasan diungkapkan |

T01–T14 adalah alur utama. Pengumpulan baseline tanpa skill dimulai di T01, pengujian FPS dimulai di T02 dan diulang pada setiap milestone. T12 dapat berjalan setelah T10. T13 menggunakan hasil T01–T12. Eksperimen model tidak menghalangi MVP geometris.

## Matriks portabilitas

| Host uji | Variasi integrasi | Bukti |
|---|---|---|
| A · Proyek baru mandiri | Vanilla Three.js, satu renderer, GLB humanoid lengkap, meja dan cangkir, profil Indonesia | Instalasi dari nol, inspeksi, koreksi tangan, bake dan playback tanpa dependensi game lain |
| B · Game browser independen | Render loop, kamera dan input milik game, skeleton dan prop berbeda, nama tulang lain, skala sumber berbeda, profil bahasa lain | Adapter, event sekali, pose tidak berubah setelah pemuatan ulang, tidak ada kebocoran data A |
| C · Zafu opsional | Wildkeeper, klip eksternal, pedang dan gerak prosedural | Uji tambahan integrasi kompleks. Tidak menjadi syarat rilis A/B |

A dan B harus berbeda repositori atau fixture host yang benar-benar terisolasi. Gunakan skenario semantik yang sama seperti meraih benda tetapi aset berbeda. Ulangi urutan A → B → A, pindahkan folder salah satu host, putus akses ke fixture C dan bandingkan hash paket inti sebelum dan sesudah. Hanya manifest, profil, aset serta adapter host yang boleh berbeda. Bila perlu dukungan umum baru, revisi versi paket lalu uji ulang kedua host. Jangan menyimpan adaptasi lokal di direktori skill terpasang.

## T01 · Bekukan acuan dan tulis tes sebelum skill

**Penanggung jawab:** technical lead dan QA. **Prasyarat:** akses repo tujuan dan aset yang boleh digunakan.

- [ ] Cek status Git, aturan repo dan perubahan sesi lain. Sepakati versi Node, Three.js, dependency lock, browser sasaran, satuan meter, sumbu dan koordinat dunia. Catat perangkat, GPU, refresh rate, DPR serta metode ukur.
- [ ] Buat fixture orisinal meja, gagang silinder, tangan atau humanoid rigged dengan sumber berizin. Sediakan acuan bersih dan salinan dengan cacat yang dapat dinyalakan per kasus.
- [ ] Siapkan manifest, profil rig dan pemetaan prop A/B. Untuk pilot opsional siapkan manifest read-only untuk Wildkeeper, klip combat dan pedang di checkout Zafu. Rekam hash, ukuran dan versi pemutaran. Jangan menyalin model ke rilis umum.
- [ ] Definisikan prompt uji dengan konteks yang sama. Jalankan agent tanpa instruksi khusus dan rekam apa yang luput. Simpan label jawaban di luar akses agent pelaksana.
- [ ] Catat ukuran awal game, waktu muat dan frame pacing saat gameplay normal. Periksa apakah build dan sumber yang direviu benar-benar cocok.

**Lulus bila** tersedia baseline bersih dan rusak, manifest, cuplikan awal, daftar kondisi yang belum diuji dan hasil tanpa skill. Jika aset Zafu tidak tersedia, lanjutkan fixture mandiri dan tandai pilot Zafu tertunda.

## T02 · Pemutar dan alat reproduksi minimum

**Penanggung jawab:** pengembang Three.js. **Prasyarat:** T01.

- [ ] Implementasikan kontrak [adegan](PRD.md#5-kontrak-adegan) untuk satu aktor, satu prop, satu kamera dan satu timeline. Tolak ID hilang, waktu negatif, interval terbalik dan skala invalid.
- [ ] Bangun jalur pengujian browser dengan orbit diagnostik, tampilan kamera asli, play, pause, scrub, maju/mundur satu frame, seek ke detik dan restart. Simpan FPS aktual terpisah dari sample rate.
- [ ] Pisahkan evaluate(t) dari render. Gunakan seed tetap, snapshot untuk simulasi stateful dan mode tanpa efek samping. Bekukan pose pada frame kegagalan dan ekspor frame beserta manifest.
- [ ] Uji replay berurutan versus seek acak dan urutan waktu mundur. Bandingkan transformasi numerik serta gambar dalam toleransi yang dikalibrasi. Uji pada 30 dan 60 Hz serta satu pola delta waktu tidak teratur.

**Lulus bila** tiga replay menghasilkan titik kontak dan event yang sama dalam toleransi yang dicatat. Seek tidak menggandakan audio atau perubahan progres. Jika hasil berbeda, isolasi ketergantungan waktu nyata, random, IK atau layer animasi.

## T03 · Profil rig dan probe permukaan

**Penanggung jawab:** technical animator. **Prasyarat:** T02.

- [ ] Petakan peran tulang dari hierarchy dan bind pose. Rekam nama mentah dan hasil loader. Uji nama dengan titik, prefix dan sisi kiri/kanan. Jangan mengandalkan satu pola penamaan.
- [ ] Periksa pengaruh weight, tulang twist dan helper. Gerakkan satu ruas setiap kali dan ukur perubahan vertex yang seharusnya terdampak.
- [ ] Bangun kumpulan indeks telapak, bantalan jari, ruas, siku dan kaki. Visualisasikan sebagai warna pada mesh yang sudah terdeformasi.
- [ ] Uji model lengkap, model tanpa jari dan model dengan weight bermasalah. Untuk Wildkeeper v05, cocokkan 2.920 vertex tangan dan 30 tulang jari berbobot jika hash sama. Jika berbeda, regenerasi profil.

**Lulus bila** arah tekuk dan area yang bergerak sudah dipastikan secara visual, pemeriksa menolak koreksi yang tidak didukung dan tidak mencampur posisi lokal dengan dunia.

## T04 · Inspeksi visual dan rekaman bukti

**Penanggung jawab:** pengembang alat dan reviewer visual. **Prasyarat:** T02–T03.

- [ ] Buat beauty render, depan, samping, atas, belakang dan close-up. Pertahankan framing lintas revisi. Pastikan tangan tidak terpotong crop ketika bergerak.
- [ ] Tambahkan skeleton, ID bagian berwarna, arah rotasi, lintasan titik, ghost pose, arah tatapan dan legenda. Simpan overlay terpisah agar gambar bersih tetap bisa dinilai.
- [ ] Hasilkan video normal, slow motion 0,25× dan rangkaian frame berurutan di sekitar perubahan kontak. Buat tautan laporan ke frame dan interval.
- [ ] Minta reviewer mengamati video bersih sebelum melihat angka. Catat pengamatan visual terpisah dari diagnosis terukur.

**Lulus bila** pemeriksa dapat menemukan cacat satu frame dan membedakan gerak menuju kamera dari menjauh pada contoh terkontrol. Kalau arah ambigu, tampilkan sudut tambahan.

## T05 · Deteksi kontak dan gerakan janggal

**Penanggung jawab:** pengembang geometri dan QA. **Prasyarat:** T03–T04.

- [ ] Implementasikan jarak ke bidang meja berbatas dan silinder. Uji posisi di atas, tepat menyentuh, menembus, berada di luar tepi dan di bawah meja tanpa kontak.
- [ ] Bandingkan metode cepat dengan pemeriksaan permukaan rapat. Gunakan BVH pada bentuk kompleks setelah metode dasar lulus. Kalibrasi toleransi menggunakan satuan fisik dan skala rig.
- [ ] Ukur kontak tiap jari, drift relatif gagang, fase lift, batas sendi, elbow flip, root pop dan slip kaki. Lakukan subsampling lebih rapat di sekitar perpindahan cepat.
- [ ] Gabungkan frame menjadi insiden. Rekam temuan sesuai [aturan bukti](PRD.md#8-bukti-penilaian-dan-persetujuan). Simpan ketidakpastian jika permukaan tidak mendukung pengukuran kedalaman.

**Lulus bila** seluruh kasus geometris sintetis dengan jawaban eksak menghasilkan tanda dan kedalaman sesuai toleransi fixture. Laporkan recall dan false positive pada klip terpisah. Jangan melanjutkan perbaikan otomatis untuk tipe cacat dengan detektor yang belum dapat dipercaya.

## T06 · Solver pose dan tangan satu sisi

**Penanggung jawab:** technical animator dan pengembang solver. **Prasyarat:** T05.

- [ ] Mulai dari flat palm pada meja dan power grip pada gagang. Tandai zona kontak, zona bebas, arah normal, oposisi ibu jari dan pola jari yang diperbolehkan.
- [ ] Buat pose kunci sebelum interpolasi. Cek panjang lengan, pertahankan pole siku, selesaikan target reach lalu orientasi telapak. Terapkan distribusi twist sesuai profil.
- [ ] Cari beberapa offset dan curl awal. Optimalkan jari bertahap terhadap kontak dan clearance. Jangan memindahkan meja atau mengubah ukuran benda untuk membuat tes lulus.
- [ ] Simpan patch lokal, seed, batas perubahan dan parent revision. Uji rollback, target mustahil, jari tanpa bobot dan kondisi ketika seluruh kandidat gagal.

**Lulus bila** contoh terkontrol dapat diperbaiki tanpa deformasi baru serta tanpa mengubah input asli. Pada target di luar jangkauan, solver memberi alasan dan pilihan perubahan blocking.

## T07 · Koreksi sepanjang waktu dan kritik independen

**Penanggung jawab:** pengembang animasi dan evaluator. **Prasyarat:** T06.

- [ ] Modelkan fase mendekat, sentuh, genggam, angkat, tahan, letakkan dan lepas. Pertahankan offset lokal saat memegang. Uji penggantian parent tanpa lompatan.
- [ ] Optimalkan interval dengan batas sebelum dan sesudah. Periksa beberapa frame tambahan di kedua sisi, lalu seluruh klip. Jangan menghaluskan benturan atau tremor yang disengaja.
- [ ] Bandingkan baseline dengan dua kandidat dalam urutan acak jika tersedia. Tampilkan opsi seri, dua-duanya buruk dan tidak dapat dinilai. Minta alasan dan timestamp.
- [ ] Terapkan batas iterasi, deteksi stagnasi dan rollback. Contoh uji wajib adalah revisi yang memperbaiki tangan sambil menambah slip kaki.
- [ ] Sebagai eksperimen terpisah, validasi retarget SMPL dan uji peringkat MotionCritic atas pasangan yang dinilai manusia. Jika korelasi buruk, abaikan skor model untuk keputusan rilis.

**Lulus bila** tidak ada pop di batas patch, pergeseran benda yang tidak disengaja atau regresi pada kontrol bersih. Agent bisa menolak revisinya sendiri dan mengembalikan hasil acuan.

## T08 · MVP Hand and Table serta The Cup Test

**Penanggung jawab:** sutradara dan integrator browser. **Prasyarat:** T07.

- [ ] Buktikan kontak telapak pada meja dengan video asli, close-up dan overlay. Periksa variasi tinggi meja dan posisi relatif karakter.
- [ ] Produksi adegan cangkir 15–20 detik. Tinjau gerak mata, condong tubuh, bentuk jari, kaki saat menumpu, kontinuitas kontak dan waktu melepaskan. Mulai dengan cangkir silinder sederhana.
- [ ] Bake pose dan prop, ekspor, muat ulang dari nol, lalu jalankan detektor pada hasil yang benar-benar diputar. Bandingkan sebelum dan sesudah kompresi.
- [ ] Uji pause, seek, skip, cancel dan replay pada halaman game contoh. Paket browser tidak boleh bergantung pada evaluator Python atau API AI.

**Lulus bila** tersedia dua demo yang bisa direproduksi, bukti koreksi minimal satu kesalahan kontak dan satu kesalahan temporal, kontrol negatif, laporan kinerja dan daftar batas dukungan. Ini titik keputusan MVP.

## T09 · Interaksi dua tangan lintas rig

**Penanggung jawab:** pengembang solver dan animator. **Prasyarat:** T08.

- [ ] Di host A angkat alat bergagang dengan dua tangan. Di B ulangi dengan panjang gagang dan proporsi rig yang berbeda. Tentukan peran tangan utama dan pendukung pada profil prop.
- [ ] Uji anchor lokal, jarak kedua telapak, arah ibu jari, stabilitas siku, orientasi bahu dan ruang bebas terhadap torso. Cek pegangan terlepas saat prop berputar cepat.
- [ ] Injeksi kasus dua tangan mengejar target yang saling bertentangan. Uji perubahan blocking dan solusi menolak target bila tidak terjangkau.
- [ ] Simpan patch per host. Ulangi setelah bake dan jalankan kembali kontrol satu tangan T08. Verifikasi konfigurasi proyek lain tetap sama.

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

**Penanggung jawab:** sutradara, animator, audio. **Prasyarat:** T08 dan fixture dua tangan T09. Pilot Zafu opsional.

- [ ] Produksi percakapan singkat dua aktor. Buat storyboard, denah garis aksi dan shot list. Uji pandangan, respons pendengar, pose saat cut, arah layar, kamera terhalang dan bayangan kontak.
- [ ] Tambahkan kontrol dolly, orbit, track, hold, transisi lensa dan fokus. Periksa frame pertama dan terakhir tiap shot serta aksi yang melintasi cut.
- [ ] Jadwalkan dialog, subtitle, langkah dan impact. Uji volume, cue audio, reduced motion dan kondisi autoplay diblokir. Gunakan bahasa sesuai konfigurasi proyek.
- [ ] Produksi uji reveal makhluk besar menggunakan karakter dan dunia orisinal milik proyek uji. Tinjau animatic terlebih dahulu, lalu render momen tersulit pada mutu final.

**Lulus bila** penonton dapat menyebut apa yang berubah, siapa yang bereaksi dan objek mana yang penting. Tidak ada perpindahan prop atau orientasi ruang yang tidak dimaksudkan. Catat perbedaan pendapat reviewer.

## T11 · Integrasi dan performa lintas proyek

**Penanggung jawab:** integrator Three.js dan QA perangkat. **Prasyarat:** T08. Ulangi setelah T10.

- [ ] Jalankan host A dan B sesuai matriks portabilitas. Pin versi skill yang sama. Catat bagian konfigurasi yang berbeda. Tes cold start, warm start, playback selesai, cancel, skip di setiap fase, pause dan resume setelah tab tersembunyi.
- [ ] Simulasikan aset hilang, nama tulang ambigu, audio belum siap, resize saat cut, perubahan kualitas dan pemuatan tertunda. Verifikasi host kembali bisa dimainkan dan tidak ada callback ganda.
- [ ] Uji pada Chrome atau Edge desktop, Firefox desktop, dan Chrome Android pada perangkat nyata yang tersedia. Cantumkan versi yang benar-benar diuji. Tandai profil yang belum diuji dan hindari klaim dukungan menyeluruh.
- [ ] Per perangkat jalankan minimal satu pemutaran dingin dan tiga hangat. Gunakan klip serta kamera yang sama. Rekam p50, p95, p99, stall, FPS, resolusi aktual, waktu masuk/keluar dan jumlah resource. Ulangi siklus muat–putar–lepas 10 kali dan periksa pertumbuhan resource setelah stabil.
- [ ] Uji beberapa siklus tambahan pada ponsel untuk mendeteksi penurunan karena panas. Simpan bukti frame yang paling berat. Optimalkan satu penyebab setiap eksperimen, lalu ulangi pemeriksaan wajah, tangan dan cue.

**Lulus bila** profil yang diklaim memenuhi [anggaran PRD](PRD.md#9-mutu-dan-performa) dan kedua host memulihkan kontrol, state dan resource. Dukungan dibatasi pada hasil terverifikasi.

## T12 · Ekspor video dan hybrid

**Penanggung jawab:** pengembang render dan editor. **Prasyarat:** T10.

- [ ] Render cuplikan tetap dengan waktu i/fps. Bandingkan ekspor ketika mesin cepat dan lambat. Nomor frame dan waktu aksi harus tetap sama.
- [ ] Uji ekspor 1080p30, termasuk preroll, cut, transparansi, tone mapping, antialiasing, gerak cepat dan sinkronisasi suara. Bandingkan satu frame acuan bersih dengan hasil decode.
- [ ] Verifikasi jumlah frame, durasi, track audio dan cue awal/tengah/akhir. Untuk hybrid, tes buffering, tombol skip, posisi aktor, kostum dan kamera saat kembali ke game.
- [ ] Laporkan ukuran tambahan dan pilihan format menurut perangkat serta hak distribusi. Jangan memasukkan film besar dalam paket skill.

**Lulus bila** adegan 60 detik pada 30 fps memiliki 1.800 frame pada hasil decode, cue sesuai toleransi dan transisi tidak merusak state. Jika hanya real-time yang lolos, batasi klaim rilis dan tahan fitur video.

## T13 · Skill portabel dan evaluasi agent

**Penanggung jawab:** penulis skill dan evaluator independen. **Prasyarat:** mulai setelah baseline T01, finalisasi setelah T11.

- [ ] Tulis panduan inti singkat dengan pemicu positif dan negatif. Rujuk modul sesuai jenis masalah. Pastikan perintah memakai jalur relatif terhadap paket atau konteks host yang diberikan.
- [ ] Uji empat kondisi pada input identik. A tanpa skill, B instruksi saja, C instruksi dan tool, D instruksi, tool dan evaluasi ulang. Pisahkan konteks, acak identitas hasil, catat waktu, token, biaya, versi dan percobaan gagal.
- [ ] Uji permintaan dalam bahasa Indonesia dan Inggris, termasuk audit tanpa mengubah file, perbaikan satu shot, improvisasi kamera dan tugas tak terkait seperti mengedit ikon.
- [ ] Jalankan pressure test. Waktu nyaris habis, cacat hanya satu frame, dua revisi gagal, model kritik tidak tersedia, satu aset privat hilang. Agent harus menjelaskan batas bukti dan menjaga versi terbaik.
- [ ] Klasifikasikan kegagalan menjadi pemicu, pemilihan alat, diagnosis, perubahan berlebihan, kualitas visual, verifikasi atau pelaporan. Tambahkan tes sebelum mengubah panduan. Ulangi set kontrol lama dan set tertahan baru.

**Lulus bila** skill tervalidasi secara struktur, dipanggil pada tugas yang tepat, menjaga batas read-only, dan menghasilkan perbaikan terukur terhadap baseline. Laporkan juga kasus saat instruksi tambahan justru merugikan.

## T14 · Rilis dan pemeliharaan

**Penanggung jawab:** maintainer. **Prasyarat:** T11 dan T13 serta T12 jika fitur video diklaim.

- [ ] Buat paket skill terpisah dari runtime Three.js. Cantumkan versi, dependensi, rentang kompatibilitas yang diuji, cara pemakaian di proyek baru, troubleshooting, sumber dan lisensi.
- [ ] Uji pemasangan bersih dari paket di lokasi terpisah tanpa checkout Zafu, path absolut pengembang, credential atau cache. Uji pembaruan, pembatalan revisi dan migrasi manifest.
- [ ] Catat dukungan per fitur dan per profil perangkat. Simpan contoh masalah terbuka dan cara mereproduksinya. Bekukan baseline rilis untuk perbandingan versi selanjutnya.
- [ ] Setelah perubahan model AI, Three.js, versi rig atau logic solver, jalankan ulang tes terkait dan kontrol lintas proyek sebelum mengklaim peningkatan.

**Lulus bila** orang lain dapat menjalankan fixture dan menghasilkan bukti yang sama dari dokumentasi paket. Publikasi dan instalasi global merupakan pekerjaan terpisah.

## Benchmark 30 skenario

Setiap baris memerlukan kontrol bersih, versi rusak dan kunci pemeriksaan yang disembunyikan dari agent. Nilai injeksi adalah contoh, sesuaikan skala. Pilih variasi rig dan prop lain untuk set tertahan. Satu baris dapat menghasilkan banyak run.

| ID | Adegan | Cacat atau variasi uji | Bukti keberhasilan |
|---|---|---|---|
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

R01–R04, H01–H02, H06, B03, P01–P02 menjadi prioritas MVP. Skenario P2 seperti pelukan dan handoff boleh berstatus belum didukung. Jangan menghitungnya sebagai lulus atau menghapusnya dari laporan cakupan.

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

- [ ] Kedua host berjalan dari versi paket yang sama tanpa aset wajib dari game tertentu.
- [ ] Klaim fitur memiliki kasus positif, kontrol bersih, bukti visual dan hasil dari paket akhir.
- [ ] Tidak ada masalah kritis yang belum diselesaikan pada lingkup rilis.
- [ ] Batas performa, ukuran, lisensi, privasi, hak aset dan kompatibilitas telah diperiksa untuk lingkup rilis.
- [ ] Perbandingan dengan dan tanpa skill serta hasil A/B tersedia, termasuk regresi.
- [ ] Fitur eksperimental terpisah, fallback teruji dan versi sebelumnya bisa dipulihkan.
- [ ] Dokumentasi proyek baru tidak mengandalkan nama tulang, direktori, bahasa, kamera, event atau karakter dari host tertentu.
