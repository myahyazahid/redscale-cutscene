# Redscale Cutscene · M1 / Inspeksi

[Buka lab adegan](index.html) · [Buka rig dan mocap](rig.html) · [Baca diagnosis N01–N12](diagnosis.md) · [Pengamatan awal](evidence/observasi.md)

Ekstrak paket dan buka HTML di Edge atau Chrome desktop dengan WebGL2. Untuk melihat hasil tidak perlu server, koneksi, instalasi atau API AI. M1 memakai dua profil host dari M0 dan tidak mengubah sumber animatic. Setiap injeksi hanya aktif dalam perbandingan.

## Coba dalam dua menit

1. Putar Jalur putus dari kamera asli. Pilih **Lonjakan**, lalu **Periksa · f122**. Pindah ke Samping dan centang Overlay. Klik −1f lalu +1f. Tokoh naik 46 cm hanya selama satu sampel, 4,067 detik. Pilih Acuan untuk memeriksa tempat yang sama. [Buka langsung](index.html#id=bridge&mode=pop&view=2&overlay&f=122).
2. Buka [penjaga dari samping](index.html#id=door&view=2&overlay&f=240). Bandingkan dengan Kamera asli dan amati kedua sepatu. Tombol di bawah gambar menunjukkan awal shot dan hasil pemeriksaan. Label selisih menunjukkan perubahan terhadap acuan, bukan putusan salah.
3. Di [inspektor rig](rig.html), pilih B15 untuk putaran penuh. Pilih Bobot / rocket, ubah sumbu X ke Z. Bandingkan dengan kin dan accad. Indeks frame dari nol. Gambar awan titik memakai subset vertex, angka perpindahan berasal dari pengukuran seluruh permukaan.

![Frame 121, 122 dan 123 dari kamera samping](evidence/jump.jpg)

## T03 · Profil dan gerak

[Profil dan perubahan tiap tulang](evidence/rigs.json) · [Gerak setiap frame](evidence/motion.json) · [Contoh putaran](evidence/Female1_B15_WalkTurnAround180.jpg)

| Rig | Sendi | Vertex mesh | Helper dari nama | Morph wajah | Pengganti |
|---|---:|---:|---:|---:|---|
| Rocketbox | 80 | 5.666 | 0 | 67 | Kepala, mata dan morph perlu uji ekspresi tersendiri |
| KinemIQ | 66 | 8.483 | 13 | 0 | Orientasi kepala, bahu dan dada |
| Studio ACCAD | 22 | 36.960 | 1 | 0 | Kepala dan tubuh, tanpa kemampuan koreksi jari |

[Uji rig](rig.mjs) memakai inverse bind melalui skeleton.pose(), hierarki, nama GLB mentah dan hasil loader. Uji prefix, titik, sisi campur, rantai kiri/kanan dan posisi bind. Setiap sendi diuji sendiri +10° pada X, Y, Z lokal, kemudian dipulihkan. Hitung perubahan vertex dalam koordinat dunia di atas 0,000001 unit. Ada 504 rotasi. Tidak ada perubahan di luar pengaruh sendi dan turunannya pada ambang ini. Tidak ditemukan weight negatif atau tak hingga atau jumlah bobot meleset di atas 0,002 pada atribut setelah pemuatan. Tidak ada tulang dengan nama twist/roll eksplisit. Nama helper hanya petunjuk. Bentuk kulit saat gerakan ekstrem masih perlu evaluasi tersendiri.

**Contoh diagnosis arah.** Pada [Rocketbox Z](evidence/rocket-Z.jpg) rotasi siku kiri menggeser pergelangan sekitar −47 mm di Z dunia dan rotasi lutut kiri menggeser pergelangan kaki +80 mm. [KinemIQ X](evidence/kin-X.jpg) memberi +42 mm dan −78 mm. [ACCAD Y](evidence/accad-Y.jpg) memberi −40 mm dan sekitar nol. Ini arah respons pada bind pose untuk kalibrasi rig dengan asumsi satu unit GLB satu meter. Gerak kulit tanpa pergeseran titik ujung dapat berasal dari putaran sepanjang ruas. Jangan menyalin sumbu antarprofil. Pemeriksa menolak peran tak dikenal, sendi tanpa bobot langsung dan ibu jari ACCAD. Status probe-only tidak mengizinkan koreksi otomatis.

### Rekaman ACCAD

| Gerak | Frame | Panjang lintasan XZ | Interval dugaan tumpuan | Sudut terbesar antar sumbu kepala dan panggul |
|---|---:|---:|---:|---|
| B02 WalkToStand | 166 | 3,61 m | 8 | 23,3° di f93 |
| B02 WalkToStandT2 | 148 | 3,41 m | 7 | 26,4° di f0 |
| B15 WalkTurnAround180 | 319 | 8,53 m | 16 | 55,8° di f318 |
| C02 RunToStand | 150 | 4,34 m | 5 | 30,0° di f35 |

[Ekstraksi](motion.mjs) menyimpan seluruh 783 sampel, termasuk posisi kepala, kaki, bahu dan panggul. BVH diasumsikan sentimeter. XZ dinormalisasi ke posisi awal panggul. Offset Y root yang sudah ditambahkan loader dikurangi agar tidak menggandakan tinggi awal. Arah badan dan kepala memakai sumbu lokal +Z yang diubah ke dunia. Ini proksi orientasi kepala, tidak mengukur pupil atau sasaran tatapan.

Dugaan tumpuan memerlukan sedikitnya 3 sampel berturut-turut dengan ToeBase ≤4,5 cm dari persentil kelima tinggi jari kaki sisi tersebut dan kelajuan 3D ≤0,35 m/s. Pada C02 kedua sisi memenuhi syarat mulai f65 sampai f149. B02 pertama baru stabil bersama dari f121 sampai f165. Ini heuristik, belum mengukur gaya atau tekanan lantai. Hitung ulang saat mengubah rig, unit, alas kaki atau permukaan.

## T04 · Bukti visual

![Kamera, ekspresi dan pembanding](evidence/check.jpg)

Kamera asli mempertahankan lingkungan. Enam kamera diagnostik mengisolasi karakter di studio, dengan grid 0,5 m dan framing yang mengikuti pose acuan pada setiap waktu. Dua close-up mengikuti tangan ID +1 dan kaki ID +1. Overlay menunjukkan skeleton, ID cabang berwarna, sumbu kepala lokal, arah wajah, perpindahan dada, jejak tangan 45 frame dan pose enam frame sebelumnya. Arah wajah memakai posisi hidung relatif terhadap pangkal kepala. Penggunaan kiri dan kanan anatomi memerlukan kalibrasi tersendiri untuk rig prosedural.

| Kasus | Visual dan suara | Pembanding |
|---|---|---|
| Jalur putus | [12 detik](media/bridge.mp4) | [Bisu dengan caption](media/bridge-mute.mp4) |
| Suara di balik pintu | [14 detik](media/door.mp4) | [Bisu](media/door-mute.mp4) · [Teks panjang](media/long.mp4) · [Ketukan tersamar](media/masked.mp4) |
| Kursi kosong | [Wajah dahulu](media/chair.mp4) | [Kursi dahulu](media/swap.mp4) |
| Kontrol satu frame | [Normal f75–149](media/contact.mp4) | [0,25×](media/slow.mp4) |

[Awal jatuh f91](evidence/bridge-cue-91.jpg) · [Ambang f210](evidence/door-cue-210.jpg) · [Sebelum](evidence/bridge-pop-121.jpg) · [Lonjakan](evidence/bridge-pop-122.jpg) · [Sesudah](evidence/bridge-pop-123.jpg). Folder evidence berisi frame berurutan f87–95 untuk papan, [f103–113 saat pelari berhenti](evidence/stop-108.jpg), f206–214 untuk ambang dan f117–127 untuk injeksi kedua adegan. JPG terpisah memakai sufiks -overlay untuk tampilan diagnostik. MP4 960 × 540 pada 30 fps. Slow motion mengulang sampel, tanpa interpolasi pose.

## T05 · Bukti mesin dan batas

[Diagnosis prioritas](diagnosis.md) · [Scan](evidence/scan.json) · [Browser](evidence/browser.json) · [Dekode](evidence/decode.json)

- Pemindaian 18.960 sampel pada 50 kombinasi host, adegan dan variasi. Detektor lonjakan membandingkan tinggi akar terhadap rata-rata dua tetangga. Selisih harus >12 cm dan selisih antartetangga <5 cm. Seluruh empat injeksi terdeteksi di f122, tanpa pemicu lain dalam sampel uji ini. Uji belum mencakup jitter rotasi atau gerak sengaja di luar contoh.
- Semua sudut kotak batas tangan ID +1 tetap di dalam crop close-up pada sampel uji. Ini tidak membuktikan tangan bebas oklusi. Tes arah memakai hasil kali titik perubahan posisi dengan arah kamera pada kamera tetap. Kasus +1 m, −1 m dan lateral dibedakan. Ambang kedalaman 1 mm. Kamera bergerak atau perpindahan kecil perlu verifikasi sisi lain.
- Penonton manusia belum diuji. N11 hanya memakai komit simulasi M0. Kualitas akting dan kesimpulan naratif tetap terbuka. T06 perlu menguji perbaikan blocking sebelum detail tangan.

## Reproduksi

Gunakan salinan kerja. Dari resources-v02 jalankan npm ci dengan Node 24, lalu masuk ke m1. Sediakan Edge desktop, Python 3, FFmpeg dan FFprobe. Langkah penulisan ulang menimpa hasil terkait. Kode tidak perlu mengunduh model baru.

~~~powershell
node rig.mjs
node motion.mjs
node build.mjs
node scan.mjs
node record.mjs
node browser.mjs
python verify.py
python package.py
~~~

**Atribusi.** Open Motion Project by ACCAD/The Ohio State University, [sumber](https://accad.osu.edu/research/motion-lab/mocap-system-and-data), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). BVH asli, perhitungan pose dunia dan visualisasi baru. Studio ACCAD turunan v01. Rocketbox © 2020 Microsoft, MIT, konversi ch-bas. KinemIQ dan Quaternius CC0. Pertahankan [pemberitahuan](../../foundation-v01/NOTICES.md), [kredit ACCAD](../../resources-v01/credits.txt) dan [lisensi program serta audio](../licenses/README.md). Proyeksi vertex dan pengujian menggunakan model tersebut. Paket tidak menyertakan profil suara privat atau data kelanjutan audio.

