# Redscale Cutscene · M2 / Kandidat MVP

[Buka pemutar](index.html) · [Pilot penonton](audience.md) · [Rekap lokal](review.html) · [Hasil teknis](evidence/test.json) · [Waktu frame](evidence/pace.json)

**Status.** Revisi dan uji teknis untuk dua adegan tersedia. Persetujuan MVP memerlukan data penonton sesuai FR00. Jangan memberi peserta akses ke laporan ini sebelum sesi selesai.

## Cara membandingkan

Buka index.html di Edge atau Chrome desktop. Pilih adegan dan host, lalu pilih kandidat. Jeda atau seret waktu, centang Samping dan bandingkan Gerak saja dengan Acuan M1. Pulihkan M1 memilih pose dan kamera semula pada waktu yang sama. Mode Tanpa cut mempertahankan gerak dan audio kandidat. W/S menguji langkah input pertama setelah selesai. Reset sesi memulai ulang fixture dari keadaan awal. Putar arsip menjalankan ulang tanpa komit misi. Playback standar menggunakan 960 × 540. Tambahkan #720p pada alamat lokal untuk 1280 × 720.

| Adegan | Sebelum | Kandidat | Diagnosis | Pembanding |
|---|---|---|---|---|
| Jalur putus · 12 detik | [M1](media/bridge-original.mp4) | [M2](media/bridge-candidate.mp4) | [Samping](media/bridge-side.mp4) | [Tanpa cut](media/bridge-wide.mp4) · [Bisu](media/bridge-candidate-mute.mp4) · [Teks panjang](media/bridge-long.mp4) |
| Suara di balik pintu · 14 detik | [M1](media/door-original.mp4) | [M2](media/door-candidate.mp4) | [Samping](media/door-side.mp4) | [Tanpa cut](media/door-wide.mp4) · [Bisu](media/door-candidate-mute.mp4) · [Teks panjang](media/door-long.mp4) |

## T06 · Perubahan

![Jalur putus](evidence/bridge.jpg)

Pada 30 sampel per detik, papan pertama bergerak di f91. Kandidat mulai mengerem setelah 3,10 dtk, kemudian beralih ke menara. Bunyi patah pertama di WAV berada sekitar 0,265 dtk sesudah awal file. Penjadwalan pada 2,77 dtk menempatkan transien sekitar 3,035 dtk. Sebelas potongan langkah diselaraskan dengan sasaran pijakan. Pembukaan melihat jalur dari sudut lebih lebar dan putaran akhir menghadap timur. Fungsi menara dan kejelasan orientasi memerlukan uji penonton.

![Suara di balik pintu](evidence/door.jpg)

Pada adegan pintu, kepala mulai mengarah ke sumber setelah 1,34 dtk, menyusul onset ketukan sekitar 1,263 dtk. Putaran tubuh dibagi menjadi enam pijakan pendek. Bayangan kedua tetap muncul pada f210 dan identitas tamu tidak disebutkan. Shot samping mulai f240 agar langkah mundur terlihat bersama ambang, lalu kembali ke ruang pada f315. Dialog dan musik dipertahankan. Versi Audio saja sama dengan acuan untuk adegan ini.

[Revisi](revision.js) memakai target pergelangan kaki dunia, penyelesaian geometris paha dan betis dengan panjang tetap, dan orientasi sepatu terpisah. [Kandidat awal ditolak](evidence/rejected-pivot.json) karena kotak sepatu berpotongan saat pivot. Jarak lateral target diperlebar dari 0,13 menjadi 0,181 kali skala per sisi dan putaran penjaga dipecah lagi. [Pengujian ulang](evidence/feet.json) tidak menemukan tumpang tindih kotak sepatu atau alas yang turun lebih dari 0,1 mm di bawah bidang referensi. Tinggi acuan jalur 0,016 m dan lantai ruangan −0,01 m.

[Hasil pijakan](evidence/metrics.json) mengukur perpindahan pusat alas dalam dua sampel berturut-turut pada fase tumpuan terencana. Kandidat memiliki drift di bawah 0,01 mm pada fase itu. Angka acuan memakai jendela tumpuan kandidat sebagai pembanding, bukan label kebenaran pijakan asli. Hasil tidak membuktikan naturalitas, bebas penetrasi seluruh tubuh atau adanya simulasi gaya. Kedua karakter tetap berupa model kaku sederhana.

## T07 · Transisi dan penonton

Dua profil host × dua adegan × dua waktu × dua jalur keluar menghasilkan 16 kasus skip dan batal. Pengujian memilih f60 dan f120 di jembatan serta f100 dan f250 di pintu. World state tersimpan ketika selesai atau dilewati. Batal memulihkan state sebelum pemutaran. Uji input memeriksa arah perpindahan pertama, dan uji arsip mempertahankan flag hadiah serta rute yang telah maju. Fixture ini menggunakan misi lokal dalam memori. Belum ada integrasi save game produksi.

[Paket penonton](../../M2-penonton.zip) berdiri sendiri. Jangan memberikan pemutar berlabel sebagai tes buta. Setiap kondisi punya kode anonim dan video tersendiri. Hasil audio, bisu, serta teks panjang harus dinilai terpisah. Isi jawaban privat tidak dimasukkan ke arsip teknis.

## T08 · Muat ulang

Format bake adalah timeline JSON 30 Hz berisi transformasi lokal, orientasi kamera, shot, perubahan properti, caption dan daftar cue. Efek pecahan memakai waktu absolut. Bank disimpan terpisah per profil dan adegan, lalu ditanam ke HTML offline. Ini format fixture Three.js, bukan ekspor animasi GLB universal.

- [Uji](test.mjs) memuat HTML setelah reload dan membandingkan semua 9.384 sampel termasuk terminal dengan evaluator sumber. Enam versi per pasangan host dan adegan. Presisi numerik tujuh desimal. Cek juga data cue, pose, kamera, properti dan teks. Pengujian rollback mengembalikan hash piksel WebGL di f260 pada tiap pasangan.
- 24 injeksi negatif ditolak meliputi lonjakan, teks bocor, prop berubah dini, frame akhir hilang, angka kamera tidak sah serta waktu audio negatif. Pemeriksaan berlaku pada kasus terkontrol.
- Seluruh 16 MP4 didekode dengan FFmpeg. Jembatan 360 frame, pintu 420 frame. Versi bisu menghapus audio tanpa mengubah gambar terkompresi. Video host A diambil pada 960 × 540. Pengukuran 720p dilakukan pada pemutar, terpisah dari ekspor MP4.

| Edge 159 · Intel UHD · D3D11 · 720p | Awal ke sampel pertama | p50 | p95 | Maks. | Sampel terlewat |
|---|---:|---:|---:|---:|---:|
| A · jalur | 203,6 ms | 34,1 ms | 42,5 ms | 48,8 ms | 0 |
| A · pintu | 6,7 ms | 34,2 ms | 42,0 ms | 43,1 ms | 0 |
| B · jalur | 29,2 ms | 33,9 ms | 42,0 ms | 43,7 ms | 0 |
| B · pintu | 1,3 ms | 33,9 ms | 42,2 ms | 43,5 ms | 0 |

Waktu diukur dari callback browser headless pada DPR 1 dan layar terdeteksi 144 Hz, satu putaran per kondisi. Nilai p95 interval perubahan sampel melebihi acuan 36,67 ms yang diusulkan PRD untuk layar 60 Hz. Tidak ada interval ≥100 ms setelah playback dimulai. Waktu awal A mencakup aktivasi audio. Sampel ini belum membuktikan kelulusan profil 60 Hz atau waktu presentasi panel. Perlu uji ulang di konfigurasi target dan pemisahan startup dingin dari hangat.

## Reproduksi

Ekstrak penuh, jalankan npm ci dari resources-v02 dengan Node 24, lalu masuk ke m2. Sediakan Edge, Python 3 dan FFmpeg. Gunakan salinan kerja karena proses membangun ulang hasil. Untuk memainkan HTML saja tidak diperlukan instalasi.

~~~powershell
node bake.mjs
node feet.mjs
node build.mjs
node test.mjs
node pace.mjs
node record.mjs
node record.mjs --extra
python survey.py
node check-review.mjs
python package.py
~~~

Bandingkan [manifest M0 A](../m0/a/manifest.json) dan [B](../m0/b/manifest.json) sebagai induk. Pertahankan [lisensi](../licenses/README.md) dan catatan asal rekaman. File audio adalah aset proyek yang sudah tersedia dari v02. Tidak ada profil suara atau data kelanjutan privat dalam paket.

