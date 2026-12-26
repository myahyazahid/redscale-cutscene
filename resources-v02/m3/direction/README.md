# T10 · Penyutradaraan

**Teknis lulus pada dua adegan orisinal. [Pemahaman cerita lulus pada satu sesi pilot](evaluasi-T10.md).** Tes M2 tidak mencakup adegan baru ini.

Buka [ruang tonton](test.html) dari folder utuh untuk peserta yang belum melihat materi. Halaman mengacak urutan, lalu meminta jawaban setelah tiap video berakhir. Unduh satu JSON lokal lewat tombol terakhir. Minta izin sebelum membaca. Gunakan sesi baru per peserta. Jangan tunjukkan bagian di bawah ini sebelum pengujian.

## Bahan peninjauan dan kriteria

- [Isyarat di gerbang, 13 detik](media/gate.mp4) · Nara datang dari kiri dan mengaku sendirian. Sesudah dua ketukan, lampu hijau kebiruan berubah merah. Jati menoleh, meminta Nara menunggu dan gerbang turun. Penonton boleh menyebut profesi, warna pakaian atau posisi alih-alih nama. Catat jika mereka menyimpulkan Jati mengendalikan gerbang secara langsung. Film tidak memperlihatkan tombol.
- [Penjaga teluk, 11 detik](media/giant.mp4) · Sosok raksasa muncul dari balik jembatan. Pengelana berjubah merah tersentak lalu menengadah. Sosok yang muncul adalah fokus, sedangkan pagar dan tubuh kecil memberi pembanding skala. Interpretasi ancaman atau perlindungan terbuka.
- Per jawaban, catat perubahan, pelaku dan respons, serta benda atau sosok penting beserta alasan. Beri status terbaca, samar atau tidak terbaca per aspek. Pertahankan tafsir yang berbeda per peserta. Satu sesi sudah dinilai. Belum ada perbandingan antarpenonton.

## Storyboard dan denah

Setiap baris memuat awal, tengah, dan frame terakhir satu shot. [Gerbang](evidence/gate.jpg) · [Teluk](evidence/giant.jpg). Pada [animatic awal](evidence/gate-before.jpg), tiang menutupi Jati di shot 4 dan gerbang terlihat dari samping di shot 6. Kamera 4 kini masuk di depan tiang. Kamera 6 mundur menyerong agar jeruji terbaca dan kedua kepala tetap terlihat. Pemeriksaan dilanjutkan ke [gestur Jati](evidence/gate-final.jpg) serta [perbandingan skala](evidence/giant-final.jpg) dalam 1920 × 1080.

~~~text
Tampak atas      −Z
                   lampu (0,−1.51)            raksasa (0,−10)
                   │                                  ↑
 Nara −2.96 → −1.38│ Jati +1.43             pengelana (−0.74,0)
 ──────────────────┼────────── sumbu X          pagar di Z −1.88
                   │ tiang +1.66
             kamera 1–6 di +Z                 kamera 1–4 di +Z
~~~

| Adegan | Waktu dalam detik | Kamera dan tujuan |
|---|---|---|
| Gerbang 1 | 0–2,40 | Track 42° → 40°. Lima langkah, dua sisi gerbang dan warna awal. |
| 2 | 2,40–4,20 | Hold 31°. Nara menghadap kanan saat bicara. |
| 3 | 4,20–5,80 | Dolly 38° → 34°. Ketukan dan perubahan warna. |
| 4 | 5,80–7,67 | Orbit 33° → 32°. Jati kembali memandang Nara dan mengangkat tangan. |
| 5 | 7,67–9,70 | Hold 39°. Lanjutkan gestur, dialog Jati dan awal gerak pintu. |
| 6 | 9,70–13 | Dolly mundur 43° → 42°. Gerbang mencapai lantai pada 10,80. |
| Teluk 1 | 0–2,30 | Dolly 44° → 42°. Pertahankan garis pandang ke laut. |
| 2 | 2,30–4,40 | Track 36° → 38°. Reaksi pada bunyi sebelum wajah makhluk terlihat. |
| 3 | 4,40–7,52 | Orbit 48° → 56°. Ikuti kepala makhluk naik. |
| 4 | 7,52–11 | Dolly mundur 55° → 49°. Perlihatkan dua siluet dan ukuran relatif. |

## Reproduksi dan batas

Jalankan dari folder ini setelah memasang dependensi resources-v02. Gunakan Node, Edge, FFmpeg dan FFprobe di PATH. Jalankan node render.mjs --draft dan periksa papan shot dahulu. Lalu node render.mjs menghasilkan MP4 H.264 AAC 1280 × 720 pada 30 fps dan dua still 1080p. Sesudah perubahan scene.js, bangun ulang host lewat node build.mjs dari ../integration sebelum node check.mjs di sini.

[Hasil uji](evidence/check.json) mencatat hash MP4, matriks kamera dan FOV pada batas shot. Pengujian memakai 390 + 330 frame dalam mode normal dan pengurangan gerak. Mode kedua mengunci kamera di tengah setiap lintasan tanpa menghapus aksi atau cut. Pengaturan draw(t, reduced, {motion, fov, focus}) mengubah gerak, sudut vertikal dalam derajat dan elevasi sasaran dalam meter. Fokus mengubah arah dan jarak fokus virtual, tanpa efek blur optik.

Raycast menguji pusat wajah pada shot dialog yang relevan, lampu pada sisipan dan pusat makhluk pada shot akhir. Ini tidak menjamin keseluruhan tubuh bebas halangan. Tes turut memeriksa arah kepala ke lawan bicara dan lampu, tumpuan pergelangan kaki, bayangan kontak prosedural, kontinuitas posisi pada cut, lengan dan jeruji yang bergerak melintasi cut. Gerak mulut berdasarkan waktu dialog, tanpa viseme rinci.

Dialog Indonesia dan efek memakai berkas proyek [audio](../../audio/index.json) berupa outside, guard, knock, step, crash dan wind. Host A memakai teks Indonesia, B memakai teks Inggris dengan suara Indonesia. Skrip berisi cue dan gain tiap sumber. Hasil decode mono mencapai puncak −7,44 dBFS dan −7,07 dBFS. Nilai tersebut bukan pengukuran kenyaringan perangkat. Uji host A mensimulasikan audio diblokir dan memastikan teks tetap muncul. Pengujian formulir lewat Edge menggunakan isian sintetis di memori yang tidak dimasukkan sebagai data peserta.
