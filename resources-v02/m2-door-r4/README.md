# Suara di Balik Pintu · R4 alternatif A

Buka index.html di Edge. R4 dan pembanding R3 memakai satu profil penjaga fiktif baru dari Sound. R3 asli dapat dipulihkan melalui tombol Pulihkan R3. Profil A memakai teks Indonesia, profil B memakai teks Inggris dan keduanya memakai suara Indonesia.

| Versi | Dialog penjaga | Berkas |
|---|---|---|
| R4 alternatif A | Tetap di luar. Aku mau memastikan dulu. | [Video R4](media/door-candidate.mp4) |
| R3 sulih suara baru | Tunggu di situ. | [Video pembanding](media/door-control.mp4) |
| R3 asli | Tunggu di situ. | [Video asli](../m2-door-r3/media/door-candidate.mp4) |

## Keputusan penyutradaraan

[Urutan gambar](evidence/story.jpg) mempertahankan pengakuan tamu, gerakan bayangan, langkah mundur dan lengan yang terangkat. Pada 9,60 detik perintah muncul bersama gestur. Pada 10,97 detik teks berganti menjadi alasan dan bertahan hingga 13,40 detik. Durasi total 14 detik. Tujuannya agar penonton memahami keputusan menunda akses untuk memeriksa keadaan. Hubungan antara ucapan dan bayangan masih harus disimpulkan penonton. Jumlah dan identitas tamu tetap terbuka.

## Rekaman dan pemeriksaan

Sound tidak bisa menggunakan rekaman lama sebagai sumber kelanjutan. Dengan izin pengguna, satu profil fiktif baru disimpan secara privat untuk dua kalimat pembanding. Keduanya memakai sumber rekaman baru yang sama. Potongan internal kata “memastikan” dirangkai ulang dari suku bunyi rekaman tersebut karena pelafalan asli kurang jelas. Sambungan masih sedikit terdengar. Rekaman koreksi kedua tidak dipakai. Kedua klip memakai penyesuaian gain 3 dB pada suara penjaga, mulai pada 9,46 detik. Panjang ujaran, intonasi dan waktu tampil teks berbeda. Audio tamu, ketukan dan musik berasal dari aset proyek sebelumnya. Berkas profil dan data kelanjutan tidak disertakan.

[Uji pemutar](evidence/check.json) memeriksa dua profil dan dua sulih suara, 421 sampel per versi, skip pada tiga titik termasuk saat dialog, pembatalan, arsip, input dan pemulihan. Kolom changes menghitung sampel teks yang berbeda dari R3 asli. Seluruh data pose, kamera, properti, gestur dan waktu shot identik dengan R3. Video memiliki 420 frame pada 30 fps. Pemeriksaan teknis belum mengukur pemahaman penonton.

[Evaluasi lima versi T07](evaluasi-T07.md) mencatat satu respons D1 yang menghubungkan pengakuan tamu, dua bayangan dan kewaspadaan penjaga. Pembanding D1 belum memiliki respons.

## Pilot D1

Ekstrak T07-pintu-R4.zip dan buka mulai.html. Hanya berikan paket anonim kepada peserta baru. Satu klip acak per orang. Pembanding menggunakan kalimat R3 dengan suara baru. Kunci ada pada evidence/conditions.json. Pertanyaan terakhir meminta alasan keputusan. Catat terpisah apakah peserta mengenali pembicara pertama, memahami larangan masuk, menyebut alasan memeriksa dan menghubungkan ucapan tamu dengan bayangan. Mengulang kalimat terakhir saja belum menunjukkan pemahaman sebab. Bedakan prediksi peserta, pilihan pemain dan tindakan yang benar-benar terjadi. Hindari memberi tahu peserta apa yang dicurigai penjaga. Jangan gabungkan hasil dengan formulir B1 atau C1.

## Reproduksi

Jalankan npm ci di resources-v02 lalu node bake.mjs, node build.mjs, node record.mjs, node check.mjs dan python package.py di m2-door-r4. Gunakan Edge, FFmpeg dan Python. Audio penjaga hasil edit tersimpan di voice. Gambar gabungan disertakan untuk inspeksi.
