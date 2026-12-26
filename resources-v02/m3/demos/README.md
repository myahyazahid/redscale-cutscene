# T09 · Studio kontak

Buka [demo mandiri](index.html) di Edge desktop. Versi koreksi jadi tampilan awal. Ubah profil, adegan, versi, sudut kamera dan kecepatan di panel. Gunakan tombol panah saat fokus di luar pemilih dan penggeser. Gunakan **Zona** untuk melihat telapak, jari, ibu jari, siku dan sepatu. Klip ini sengaja tanpa suara.

| Pemeriksaan | Rekaman 960 × 540, 30 fps | Yang perlu diamati |
| --- | --- | --- |
| Tumpuan, 6 detik | [Seluruh tubuh](media/table.mp4) · [Detail](media/close.mp4) · [Zona](media/zones.mp4) | Detik 1,8–4,3. Bandingkan versi acuan yang menembus meja 24 mm dengan koreksi. |
| Minum, 16 detik | [The Cup Test](media/cup.mp4) · [Urutan visual](evidence/cup-sheet.jpg) | Mata mengarah ke bawah saat mendekat, badan mencondong, jari melingkar pada 3,2–4,3. Angkat pada 5, bibir bertemu tepi sekitar 8–9. Setelah kembali ke meja pada 12, jari terbuka pada 12,6–13,3. |
| Gagang, 7 detik | [A](media/tool-a.mp4) · [B](media/tool-b.mp4) | Tangan utama dan pendukung terkunci pada 1,5–5,5. Perhatikan rotasi saat terangkat dan tumpuan saat kembali. A memakai panjang 86 cm dan B 72 cm. |

Untuk melihat tumpuan kaki yang tertutup meja di kamera utama, pilih **Tumpuan kaki**. Kandidat slip memakai pegangan terkoreksi dengan injeksi geser 45 mm pada kaki menumpu. Tombol **Lewati** menyelesaikan misi sekali, **Batal** keluar tanpa memberi progres, **Arsip** memutar ulang tanpa mengubah progres. W/S menguji pengembalian kendali zoom. Ini simulasi status misi minimal dengan dua profil rig, sedangkan integrasi game diuji di [T11](../integration/a/index.html).

## Penilaian independen

Berikan hanya [tautan penilaian](review.html) dan folder media kepada penonton yang belum melihat versi atau kunci jawaban. Setiap sesi membandingkan tiga pasangan dari tiga rekaman profil B dengan urutan pasangan dan sisi acak. Video menampilkan gagang dan sisipan kaki secara bersamaan. Penonton memilih A, B, seri, dua-duanya buruk atau tidak dapat dinilai, lalu memasukkan alasan dan detik. Jawaban diunduh secara lokal. Jangan mengumpulkan identitas atau menerima berkas tanpa izin. Uji otomatis membuang jawabannya sendiri.

Khusus evaluator, identitas 51 = acuan, 26 = koreksi, 92 = kandidat slip. Kembalikan pilihan A/B ke urutan angka pada kolom takes untuk tiap pasangan. Pertahankan pilihan nonpreferensi dan perselisihan. Belum ada hasil manusia yang dihitung.

## Bukti dan batas pengukuran

- [Bake](evidence/bake.json) mencakup 18 trek, 5.238 sampel termasuk pose akhir. JSON awal berjumlah 22.493.980 byte. Pembulatan enam desimal dan gzip menghasilkan 1.434.691 byte sebelum base64. Selisih maksimum semua metrik di bawah 0,002 mm. Angka itu mengukur perubahan akibat ekspor saja.
- [Uji browser](evidence/browser.json) memeriksa hash, ukuran trek, nilai puncak setelah memuat ulang di Edge dan kontrol. Detektor memeriksa pose terdekode yang sama dengan yang diterapkan ke rig di setiap bingkai. Ukuran celah dan penetrasi memakai proksi ruas serta bidang atau silinder saat kontak wajib. Drift dihitung di ruang lokal prop dan slip terhadap lintasan tumpuan. Nilai nol di luar interval tidak menjamin bebas benturan. Ambang peringatan UI 2 mm berlaku lokal pada fixture ini.
- [Verifikasi video](evidence/media.json) memeriksa seluruh aliran video, jumlah frame, ukuran, hash dan unduhan formulir. Video menghilangkan satu sampel terminal supaya durasi tepat.
- Model terdiri dari primitif artikulasi. Ibu jari, bibir, alis dan gerak mata disederhanakan. Posisi bibir menggunakan target prosedural. Kontak jari bukan simulasi jaringan lunak. Kamera samping diperlukan untuk menilai kaki. Belum ada klaim rig impor, kain, cairan, pengukuran piksel panel atau dukungan ponsel.

## Reproduksi

Gunakan dependensi yang terkunci di resources-v02, Edge desktop, FFmpeg dan FFprobe di PATH. Dari folder demos jalankan perintah berikut.

~~~powershell
node build.mjs
node render.mjs --stills
node render.mjs
node verify.mjs
node test.mjs --perf
~~~

Build memasukkan trek gzip dan Three.js langsung ke HTML. Pemutaran hanya memerlukan browser dengan WebGL2, DecompressionStream dan Web Crypto pada konteks lokal tepercaya atau HTTPS. [Lisensi Three.js](../../licenses/three.txt).

## Pemutaran di Edge 159.0.4402.78

Semua 18 trek berhasil dimuat, dijalankan dan diperiksa. Puncak metrik sesudah dekode cocok dengan hasil bake dalam toleransi 0,0001 mm. Setiap sampel menggunakan empat geometri dan satu tekstur yang tercatat oleh renderer.

[Pengukuran](evidence/perf.json) memakai satu putaran hangat per klip di Edge headless, 960 × 540, laju sasaran 30 fps. Kolom masuk mengukur waktu muat ulang hingga pemanggilan render awal. Kolom p dan maksimum mengukur interval callback requestAnimationFrame saat indeks berubah, dalam milidetik. Jeda dihitung mulai 100 ms. Lewat merupakan jumlah indeks yang tidak teramati termasuk pose akhir. Panggilan dan segitiga diambil pada pose akhir. Pengukuran ini hanya indikasi penjadwalan, belum mengukur presentasi layar fisik.

| Trek | Masuk | FPS | p50 | p95 | p99 | Maks | Jeda | Lewat | Panggilan | Segitiga |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| a-table-fixed | 46.4 | 29.83 | 34.7 | 35.1 | 35.4 | 68.8 | 0 | 0 | 129 | 37192 |
| a-cup-fixed | 59.2 | 29.93 | 34.7 | 35.0 | 35.2 | 76.6 | 0 | 0 | 136 | 39020 |
| a-tool-fixed | 54.6 | 29.83 | 34.7 | 35.2 | 35.7 | 76.3 | 0 | 0 | 138 | 38336 |
| b-tool-fixed | 55.4 | 29.80 | 34.7 | 35.1 | 35.3 | 76.5 | 0 | 0 | 137 | 37940 |
