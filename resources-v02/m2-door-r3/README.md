# Suara di Balik Pintu · R3 interior

Buka index.html di Edge. Pilih R3 atau R2 pada frame yang sama untuk membandingkan ruang. Tombol Pulihkan R2 mengembalikan acuan bayangan + akting. Video utama ada di media/door-candidate.mp4. [Perbandingan tiga sudut](evidence/compare.jpg) menampilkan R2 di kiri dan R3 di kanan.

## Hipotesis

Dalam tes R2 akting, penonton menduga ada orang di luar yang hendak masuk tetapi ruang masih terasa terbuka. R3 menguji apakah penonton bisa menjelaskan letak tokoh yang terlihat terhadap pintu dan sumber ketukan. Peran penjaga, pembicara dan maksud akhir dinilai terpisah.

| Momen | Petunjuk ruang |
|---|---|
| 0–3 detik | Dinding bertemu di sudut, balok plafon dan panel mengelilingi pintu. |
| 3–7 detik | Sudut dinding belakang menggantikan latar terbuka di belakang pendengar. |
| 7–8 detik | Ambang batu polos menjaga bayangan terlihat tanpa garis sambungan papan. |
| 8–14 detik | Lantai kayu dan panel menyambung dari sisi pintu ke belakang tokoh. |

Ukuran ruang 7,50 × 7,74 m dengan plafon sekitar 3,26 m. Geometri baru digabung menjadi satu objek render. Permukaan menerima bayangan, tetapi selubung ruang tidak ikut menghalangi lampu utama agar pencahayaan karakter tetap sama. Tidak ada perubahan tanda peran, kunci, furnitur, arah suara atau dialog. Geometri ini untuk prototipe visual. Belum ada pengujian tabrakan atau navigasi game di ruang baru.

## Bukti

[Hasil pemeriksaan](evidence/check.json) membandingkan seluruh 421 sampel untuk masing-masing profil dengan R2 akting dan menguji skip sebelum dan setelah petunjuk, pembatalan, arsip, input pertama, serta pemulihan R2. Nilai changes menghitung perbedaan data animasi, bukan piksel. Video profil A memuat 420 frame, 30 fps, 14 detik dan audio AAC yang disalin dari acuan. [Cuplikan dua profil](evidence/profiles.jpg) dan [urutan gambar](evidence/story.jpg) untuk inspeksi. [Evaluasi empat versi](evaluasi-T07.md) mencatat satu respons C1 pada R3. Posisi kedua pihak terbaca, keraguan penjaga belum terkonfirmasi.

## Uji penonton C1

Ekstrak T07-pintu-R3.zip dan buka mulai.html. Tiap peserta baru mendapat satu klip acak, R2 akting atau R3 interior. Audio penuh dan teks standar sama. Gunakan hanya paket anonim untuk peserta. Kunci ada di evidence/conditions.json. Periksa kode klip dan questionnaire C1 karena kode klip acuan juga pernah dipakai dalam B1.

Catat apakah jawaban menyebut lokasi tiap tokoh dan bukti ruang, lalu nilai emosi, atribusi suara serta keputusan penjaga secara terpisah. Bedakan tindakan pilihan pemain dari tafsirnya atas keputusan tokoh. Pertanyaan lokasi C1 tidak menyebut interior. Bandingkan dua kondisi C1 dengan penonton baru tanpa menggabungkannya dengan hasil B1. Jangan menyimpulkan unsur interior mana yang berpengaruh dari perbandingan ini saja.

## Reproduksi

Jalankan npm ci di resources-v02. Dari m2-door-r3 jalankan node bake.mjs, node build.mjs, node record.mjs, node check.mjs dan python package.py. Perlu Edge, FFmpeg dan Python. Gambar gabungan adalah dokumentasi inspeksi yang disertakan.
