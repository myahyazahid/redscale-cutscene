# T05 · Diagnosis dan keputusan revisi

[Pengamatan awal](evidence/observasi.md) · [Hasil scan per host](evidence/scan.json) · [Uji browser](evidence/browser.json) · [Indeks video](README.md)

Indeks frame mulai dari nol pada 30 Hz. Rentang dalam tabel menyertakan kedua ujung. Klik tautan inspeksi untuk membuka kasus pada frame terkait. Angka adalah bukti fixture. Penafsiran pemain masih memerlukan uji manusia.

## Prioritas untuk T06

| Lokasi dan waktu | Temuan serta dampak | Alternatif penjelasan | Uji perbaikan berikut |
|---|---|---|---|
| [Penjaga mundur, samping f240](index.html#id=door&view=2&overlay&f=240) | Akar dan kedua sepatu bergeser bersama 0,62 m di +Z pada 7,3–9 dtk. Tidak ada langkah penopang bergantian. Kamera asli menyorot ambang selama perpindahan, sehingga penonton hanya melihat posisi akhir saat kembali. | Gerak bisa sengaja disingkat di luar gambar. Animatic masih memakai anggota tubuh kaku. | Buat mundur satu langkah dengan tumpuan bergantian. Bandingkan dari samping dan kamera asli sambil mempertahankan cue bayangan f210 dan jawaban f300. |
| [Jalur putus, f77](index.html#id=bridge&f=77&view=2&overlay) | Amplitudo ayunan mulai menurun f77. Cut dan cue patah mulai f90. Papan pertama mulai bergerak f91. Akar baru berhenti f108. Tokoh mungkin terkesan mengetahui bahaya sebelum kerusakan. | Bisa berupa antisipasi jarak tepi atau tanda bahaya yang belum dianimasikan. | Jangan menyamakan ayunan dengan bukti kesadaran. Bandingkan versi dengan bunyi retak pendahulu dan versi dengan pengereman sesudah kerusakan. Pertahankan posisi berhenti aman. |
| [Arah baru, f330](index.html#id=bridge&f=330) | Tokoh mulai memutar badan sesudah f180. Kamera mulai mengikuti sesudah f240 dan menghadap timur kuat mulai f306. Versi tanpa cut kehilangan pusat menara sesudah f55. | Pusat menara keluar bidang belum berarti seluruh jalur hilang. Pemain bisa menavigasi dari bentuk jalan. | Bandingkan framing akhir, arah input pertama dan alasan memilih rute. Tambahkan petunjuk ruang hanya jika dibutuhkan. |
| [Penjaga mendengar, f31](index.html#id=door&f=31&view=1&overlay) | Cue ketukan dijadwalkan f30. Rotasi kepala lokal melewati 0,001 rad f31. Suara luar dijadwalkan f90, bayangan kedua hadir f210, kamera kembali f300. | Awal buffer dapat mendahului bunyi yang terdengar. Arah mata tidak dikendalikan terpisah. | Ukur onset gelombang dan uji jeda kepala terhadap onset. Pertahankan ruang untuk penafsiran jumlah tamu. |

### Pembanding N01–N12

| ID | Pembanding dan bukti | Keputusan dan batas |
|---|---|---|
| N01 | [Wide jembatan](index.html#id=bridge&mode=wide&f=330) dan [cut asli](index.html#id=bridge&f=330). Pusat menara masuk bidang 56 dari 360 frame pada wide, 119 pada acuan A. | Perbedaan framing terukur. Wide masih mengendalikan kamera. Kebebasan bergerak dan pemahaman perlu pilot terpisah. |
| N02 | [Papan utuh](index.html#id=bridge&mode=intact&f=122). Cue dan caption bertahan, tidak ada papan turun. Acuan bergerak sejak f91. | Konflik audiovisual disengaja dalam sampel rusak. Periksa sinkronisasi properti sebelum menyalahkan motivasi tokoh. |
| N03 | [Bayangan dini](index.html#id=door&mode=early&f=60). Pada f59 perbedaan piksel nol. Pada f60 terdapat 933 piksel berbeda. Acuan baru memunculkan bayangan kedua f210. | Bukti waktu reveal. Belum tentu penonton mengenali dua orang. Bayangan bisa berasal dari sepasang kaki. |
| N04 | [Potongan melompati sebab](index.html#id=bridge&mode=cut&f=105). Shot break hilang, langsung ke reaction f90. | Suara dan caption dapat menjembatani elipsis. Uji penjelasan pemain tanpa petunjuk. |
| N05 | [Lampu bergerak](index.html#id=bridge&mode=lamp&f=269). Pusat lampu masuk bidang pada 71 frame mulai f259. [Variasi gelap](index.html#id=door&mode=dark&f=233) menurunkan rata-rata kanal RGB f233 dari 109,8 ke 12,7 dalam skala 0–255. | Lampu bisa bersaing dengan menara. Rata-rata RGB bukan rasio kontras atau rekaman pandangan. Periksa lokasi yang diingat penonton. |
| N06 | [Kepala tanpa giliran](index.html#id=door&mode=freeze&f=50&view=1&overlay). Selisih arah wajah terhadap acuan melebihi 5° pada f38–96 dengan dialog sama. | Perubahan orientasi terukur. Sikap curiga atau percaya belum bisa dipastikan dari selisih sudut. |
| N07 | [Suara tertutup](media/masked.mp4) dan [acuan](media/door.mp4). Gain ketukan turun dari 0,8 ke 0,006, sekitar −42,5 dB. Ada tambahan angin. [Versi terlambat](index.html#id=door&mode=late&f=30) menggeser cue 1 detik secara terpisah. | Ini uji tekanan gabungan untuk masking. Pisahkan perubahan gain dari angin sebelum memilih perbaikan. Uji tanpa teks untuk pengenalan sumber. |
| N08 | [Nama bocor](index.html#id=door&mode=spoiler&f=120). Nama muncul f90–179 menggantikan label netral. | Melanggar brief identitas tersembunyi. Pertahankan label berdasarkan lokasi. |
| N09 | [Teks tiga baris](media/long.mp4) pada f210–299. Sekitar 50 ribu piksel berubah pada f233. Saat f210, hanya 13 piksel pada area perubahan bayangan melewati kedua ambang perbandingan. | Di 960 × 540 belum terbukti ada penutupan besar atas bayangan. Teks panjang adalah stres tata letak, bukan terjemahan final. Ukuran kecil, perhatian terbagi, dan kecepatan baca perlu diuji. |
| N10 | [Arah terbalik](index.html#id=bridge&mode=reverse&f=349). Kamera diputar 180° pada f330. Komponen arah timur yang semula >0,95 hilang. | Konflik arah di gambar terbukti. Jangan mengklaim salah input tanpa pemain. M0 menguji W/S dalam fixture. |
| N11 | [Empat replay M0](evidence/browser.json) memanggil finish, seek 1→4→2 dan finish dua kali di dua host dan dua adegan. Hanya satu finish, nol sumber tersisa. | Komit simulasi tetap satu. Resume save dengan progres misi lebih jauh atau inventaris hadiah game asli belum ada. |
| N12 | [Wajah dahulu](media/chair.mp4) dan [kursi dahulu](media/swap.mp4). Pembukaan sama. Dua shot berikutnya bertukar pada f90 dan f180. | Ini studi urutan visual tanpa dialog. Wajah animatic masih sederhana. Catat saat penonton sadar ada yang absen dan tafsir spontan. Jangan menyimpulkan kematian. |

### Cara membaca bukti

- Estimasi frustum memakai titik pusat objek, bukan tes oklusi. Flag dalam scan.json berisi frame pertama, terakhir dan jumlah. Rangkaian di antaranya bisa terputus.
- Perbandingan piksel memakai jumlah selisih absolut RGB >20, atau >10 pada kanal merah untuk teks terhadap acuan. Uji tumpang tindih membandingkan ambang yang dirender dengan dan tanpa bayangan. Caption dihitung pada raster akhir.
- Label dua kaki bergeser pada viewer adalah indikator. Kedua pusat sepatu harus bergerak lebih dari 6 cm selama sembilan frame dengan perubahan tinggi masing-masing di bawah 2 mm dan perubahan tinggi akar di bawah 1 mm. Filter juga dapat menangkap pivot. Periksa tumpuan dan tujuan gerak sebelum koreksi.
- Tiga reviewer M0 mengamati cuplikan versi awal. Mereka tidak menguji seluruh variasi M1. Tidak ada skor penonton, hasil eye tracking atau persetujuan artistik dalam laporan ini.

