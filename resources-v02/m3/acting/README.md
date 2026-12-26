# Studi akting 01 · Sebelum M4

**PASS · Pemeriksaan teknis lulus dan pemilik proyek menyetujui hasil setelah menonton langsung.** Ekspresi karakter sudah dapat ditafsirkan. Pertahankan Teluk versi takjub dan takut serta Gerbang versi waspada sebagai acuan akting untuk M4. Uji penonton tambahan tidak diperlukan. Dua film acuan T10 dan host M3 tetap utuh. Studi ini tidak mengubah kelulusan pemahaman cerita T10.

## Cara menonton

Untuk pemeriksaan produksi, buka [studio 3D](index.html) atau [video perbandingan 35 detik](media/perbandingan.mp4). Video menempatkan acuan di kiri dan revisi di kanan. Pada layar sempit, studio menempatkan acuan di atas. Baca [riset, sumber dan panduan untuk adegan lain](riset.md) untuk memahami pilihan gerak.

| Waktu pada perbandingan | Film tunggal | Fokus |
|---|---|---|
| 0–11 detik | [Teluk · takjub](media/giant.mp4) | Tubuh menahan kejutan, lalu lengan terbuka dan bahu turun. |
| 11–22 detik | [Teluk · takut](media/fear.mp4) | Gangguan awal sama. Tokoh mundur lebih jauh dan mempertahankan lengan defensif. |
| 22–35 detik | [Gerbang](media/gate.mp4) | Jati menyimak, mengecek lampu dan memberi isyarat. Nara menahan gerak. Keduanya merespons benturan. |

Studio memutar dua rig Three.js dengan jam yang sama. Gunakan tombol momen, kamera profil dan kecepatan ¼× untuk mengecek kontak. Kamera depan memperlihatkan arah mata serta ekspresi di luar sudut film. Di Gerbang, kamera inspeksi beralih dari Nara ke Jati pada 4,2 detik. Kamera tenang hanya menahan posisi kamera film di dalam masing-masing shot. [Contoh empat sudut](evidence/compare.jpg) memperlihatkan versi acuan dan revisi.

## Hasil terukur

[Perbandingan gerak 30 Hz](evidence/motion.json) mengukur perubahan posisi lokal torso serta selisih fleksi kedua siku di jendela 3,3–5,1 detik. Selisih siku dihitung dari nilai maksimum yang terjadi serentak pada sepasang lengan. Waktu puncak siku memakai lengan pada sisi −X lokal.

| Ukuran | T10 | Takjub | Takut |
|---|---:|---:|---:|
| Penurunan torso maksimum | 3,4 cm | 12,0 cm | 12,0 cm |
| Mundur satu kaki | 0 cm | 16,1 cm | 25,3 cm |
| Selisih sudut siku maksimum | 5,2° | 26,8° | 42,1° |
| Puncak penurunan torso | 4,00 dtk | 4,03 dtk | 4,03 dtk |
| Puncak fleksi siku | 4,00 dtk | 4,73 dtk | 4,97 dtk |

Pada 120 Hz, puncak kedip sekitar 3,66 detik, bahu 3,83 dan penurunan badan 4,03. Langkah baru mulai 4,39 agar kaki terlihat setelah cut 4,40. Pergeseran pergelangan kaki yang sedang menumpu di bawah 0,001 mm dalam simulasi. Puncak angkat sepatu sekitar 7,5 cm. Sesudah 5,7 detik, penyimpangan sumbu kepala dari titik di antara mata makhluk di bawah 1°. Penguncian ini dibuat secara prosedural. 

Di Gerbang, korelasi Pearson tinggi bukaan mulut dengan RMS audio mono per 1/30 detik naik dari 0,66 menjadi 0,95 untuk Jati dan dari 0,80 menjadi 0,96 untuk Nara. Setiap perhitungan mencakup 90 sampel termasuk hening. Nilai tinggi memang diharapkan karena kurva mulut diturunkan dari energi rekaman. Ini hanya pemeriksaan sinkronisasi kasar. Kejelasan kata, bentuk fonem dan pemahaman dialog perlu dinilai terpisah.

## Pemeriksaan teknis dan batas

- [Pemeriksaan adegan](evidence/check.json) meliputi 1.050 frame masing-masing pada mode normal dan kamera tenang. Matriks kamera, FOV dan transformasi gerbang, lampu atau makhluk sesuai acuan. Uji juga memeriksa kesinambungan di batas cut, target raycast, arah kepala kedua pembicara pada dua momen, kestabilan kaki, pose saat seek dan stream AAC yang identik per film tunggal. Perbandingan gabungan memakai enkode ulang audio setelah penyambungan.
- [Uji studio Edge](evidence/studio.json) mencakup tiga pilihan film, tiga kamera, seek, kontrol frame, bisu, perubahan kecepatan dan pemeriksaan lebar 375 piksel. [Tes formulir](evidence/form.json) memakai jawaban otomatis yang dibuang. Persetujuan pemilik proyek diberikan langsung di percakapan.
- Rig stilisasi memakai ruas kaku. Tangan berbentuk sederhana, tanpa jari ekspresif. Tidak ada otot wajah terperinci, simulasi pakaian, dinamika massa, pemindaian seluruh tabrakan atau bukti performa perangkat seluler. Versi baru memakai kamera serta audio lama agar perbandingan lebih terarah. Langkah mundur tidak diberi efek suara tambahan. Perubahan dilakukan pada beberapa saluran akting sekaligus, sehingga preferensi satu versi belum mengisolasi penyebabnya.

## Arsip protokol [tes penonton](test.html) opsional

1. Berikan hanya halaman tes kepada peserta. Untuk mengulang pengalaman awal, gunakan mode tanpa suara. Uji audio dalam sesi terpisah dan catat paparan sebelumnya. Teks film tetap tampil pada kedua mode. Pengacakan ulang dilakukan per sesi dan per kelompok.
2. Penonton menjawab terbuka setelah setiap cuplikan, memberi nilai 1–5 atau tidak dapat menilai, lalu memilih versi paling meyakinkan beserta alasan. Tersedia pilihan seri dan semua kurang meyakinkan. Hasil disimpan lokal tanpa nama. Nama berkas internal dapat terlihat bila peserta memeriksa sumber halaman. Pengacakan ini untuk pilot informal.
3. Rekap terpisah untuk penonton baru dan berulang, serta mode suara. Periksa pengenalan pemicu, siapa yang bereaksi, perubahan emosi, momen kaku, nilai naturalitas dan pilihan per kelompok. Simpan perbedaan tafsir. Respons “tidak bisa menilai” tidak dihitung sebagai skor tengah. Jangan menganggap lima cuplikan satu orang sebagai lima peserta.
4. Protokol ini disimpan untuk studi lain. Keputusan Studi akting 01 sudah final berdasarkan peninjauan pemilik proyek.

## Reproduksi

Ekstrak seluruh ZIP. Buka MULAI.html atau STUDIO.html untuk masuk ke studio perbandingan. Gunakan Edge desktop dengan WebGL2. Tidak perlu jaringan saat menonton. Untuk membangun ulang, pasang dependensi dari resources-v02 lewat npm ci. Dari resources-v02/m3/acting, gunakan Python 3, Node 24, Edge dan FFmpeg dengan FFprobe. compare.py memakai font Arial Bold di Windows.

~~~powershell
python speech.py
node build.mjs
node render.mjs --draft
node render.mjs
node verify.mjs
node motion.mjs
node browser.mjs
node form.mjs
python compare.py
python package.py
~~~

[Three.js r180](../../licenses/three.txt) memakai lisensi MIT. Tokoh dan dunia dibuat untuk proyek ini. Rekaman dialog, efek serta atmosfer berasal dari aset Sound proyek yang sudah ada. Tidak ada pembuatan profil suara baru. Paket tidak berisi jawaban penonton atau profil suara privat.
