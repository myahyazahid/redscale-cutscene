# T09 · Kontak pada fixture terkontrol

Buka [pemutar](../demos/index.html) untuk membandingkan acuan cacat, koreksi dan kandidat slip. Pilih host, klip dan kamera yang sama. Di [audit numerik](evidence/audit.json), nomor frame dimulai dari nol pada 60 Hz. Bagi dua untuk mencari frame terdekat dalam demo 30 Hz. Seluruh besaran panjang pada JSON dalam meter.

## Hasil

| Uji | Hasil |
|---|---|
| Bidang meja berbatas dan silinder bertutup | 42/42 jarak eksak benar hingga 10⁻⁹ m, termasuk bawah, tepi dan sudut |
| Perbandingan cepat dengan rapat | Selisih maksimum 0,235 mm pada jarak jari, 5 lawan 33 sampel per ruas pada 120 Hz |
| Injeksi sintetis terpisah pada B | 24/24 insiden terdeteksi, Wilson 95% sekitar 86–100%. Nol temuan tanpa pasangan |
| Jendela bersih | 0/18 positif palsu pada potongan satu detik, Wilson 95% sekitar 0–18% |
| Koreksi enam acuan | 6/6 persis sama dengan kontrol bersih. Seluruh transformasi prop tetap. Kandidat yang menambah slip 45 mm ditolak 6/6 dan hash acuan dipulihkan |
| Variasi | 12 lintasan tambahan pada kombinasi (x aktor, tinggi meja) −3 cm dan 84 cm atau +3 cm dan 89 cm. Tidak ada insiden terdeteksi |
| Dua tangan | Putaran puncak sekitar 158°/s. Pegangan dan jarak telapak tetap saat terkunci di A serta B. Konflik anchor dan target di luar jangkauan ditolak |

Jarak acuan meja menembus 24 mm. Pada cangkir serta alat, kesalahan anchor mencapai 36,72 mm selama pengangkatan. Koreksi menghapus offset dan drift lokal, lalu menutup jari hingga ruas menyinggung silinder. Contoh [patch cangkir A](evidence/a-cup-patch.json), [alat A](evidence/a-tool-patch.json), [alat B](evidence/b-tool-patch.json). Pengujian awal juga menemukan jari melewati tepi meja sebelum kontak. Lintasan kini mengangkat tangan lebih dahulu. Pemeriksaan terpisah terhadap meja dan prop mencakup semua fase enam klip bersih pada 120 Hz.

## Reproduksi dan metode

Dari folder ini jalankan `node weights.mjs` dan `node verify.mjs` dengan dependensi proyek resources-v02. Keduanya menulis ulang bukti masing-masing. Pengujian Node tidak memakai kamera, browser, resolusi render atau model AI. Lihat [uji pemutar](../demos/README.md) untuk hasil bake dan browser.

- [Profil bobot](evidence/weights.json) dan peta indeks tersimpan per hash. [Rocket](evidence/rocket.svg) dan [Kin](evidence/kin.svg) memiliki masing-masing 30 sendi jari berbobot. Salinan dengan bobot rusak dan [ACCAD](evidence/accad.svg) tanpa jari ditolak untuk koreksi rinci. Profil ini hanya memeriksa kelayakan data. Solver demonstrasi memakai rig artikulasi prosedural.
- Meja menerima telapak dan lima jari sepanjang 1,8–4,3 detik. Normal atas +Y. Silinder menerima ruas pada permukaan radial dan ibu jari dari sisi berlawanan. Cangkir terkunci 4,3–12,6 detik, alat 1,5–5,5 detik. Tangan +X utama, −X pendukung. Jarak antaranchor 36 cm di A dan 31,4 cm di B. Gagang masing-masing 86 dan 72 cm. Skala B 0,957. Target di luar panjang dua ruas lengan meminta perubahan posisi aktor atau permukaan kerja.
- Pemeriksaan deteksi menggunakan ambang celah dan kedalaman 2 mm, drift 3 mm dan slip 4 mm dikali skala rig. Ambang lain terdapat di `review.js`. Fokus kontak wajib hanya saat lock. Deteksi terpisah menilai tumpuan, pengangkatan dini, perubahan root, pole dan fleksi siku. Angka torso menunjukkan intrusi ke buffer 25 mm dari pendekatan kapsul, bukan uji seluruh pakaian.
- Set uji B memakai x 1,3 cm dan meja 87,2 cm di luar variasi utama. Setelah pose dihasilkan, skrip menyuntikkan delapan gangguan per klip tanpa memasukkan label ke detektor. Pencocokan satu lawan satu memerlukan aktor, prop, jenis dan IoU waktu minimal 0,5, toleransi satu sampel untuk kasus satu frame. Beberapa gangguan mengubah saluran kinematika secara langsung. Hasil ini hanya uji eksplorasi sintetis, dengan jendela yang saling berkaitan dan parameter rig yang sudah diketahui.
- Pencarian deterministik mencoba kombinasi offset, drift dan curl lalu tiap jari. Hentikan saat stagnan atau setelah tiga lintasan. Simpan seed identifikasi, batas dan hash induk. Uji seluruh klip termasuk sisi luar patch, durasi sentuh hingga lepas, reproduksi prop melalui ruang lokal tiap tangan, panjang lengan dan posisi bibir saat minum. Tidak ada filter perata gerak. Jika anchor bertentangan, ubah jarak pegangan dalam konfigurasi blocking dan jalankan ulang sebelum bake.

## Permukaan dan pengaruh tulang

Jalankan node surface.mjs untuk membangun BVH dari snapshot segitiga gagang melengkung terbuka. [Hasil](evidence/surface.json) menunjukkan 512 kueri jarak yang sama dengan pemindaian lengkap. BVH memerlukan 25.917 pemeriksaan segitiga dibandingkan 1.073.152 pada pembanding. Kedalaman bertanda dibiarkan null pada permukaan terbuka. Bangun ulang setelah deformasi. Uji ini terpisah dari solver bidang dan silinder.

Peta indeks mengambil tulang dengan bobot terbesar. Warna biru menunjukkan kaki, hijau lengan bawah, toska tangan, merah ruas dan jingga ruas ujung sebagai pendekatan bantalan. SVG memproyeksikan posisi vertex terdeformasi pada 45% durasi drink, Action_pick_up_from_a_table dan PickUpBox. Peta ini tidak menentukan titik sentuh anatomis. Skrip weights.mjs menggunakan GLB lokal di resources-v01 dan foundation-v01 serta manifes M1. Aset referensi asli tidak disalin ke paket M3.

## Batas

Kapsul jari dan sampel telapak mengukur proksi. Kontak kulit kompleks, nilai kedalaman mesh terbuka, seluruh benturan antaranggota tubuh, Wildkeeper dan retarget SMPL belum diverifikasi di sini. Belum ada korelasi MotionCritic dengan penilaian manusia. Gunakan [tes pasangan](../demos/review.html) untuk kritik independen. Angka keberhasilan ini tidak menilai naturalitas, preferensi atau dukungan rig umum.

