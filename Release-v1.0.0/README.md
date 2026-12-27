# Redscale Cutscene v1.0.0

Rilis lokal untuk Codex dan game Three.js desktop. Skill sudah dipasang di repo Zafu pada .agents/skills/redscale-cutscene. Codex CLI 0.144.4 melaporkan satu entri redscale-cutscene dengan scope repo dan enabled true. Tidak ada publikasi npm, instalasi global atau perubahan pada logika game.

## Cara pakai di Zafu

Buka folder Zafu di Codex. Di chat, ketik $ lalu pilih redscale-cutscene atau langsung kirim salah satu prompt berikut. Tidak perlu menjalankan npx. Jika belum muncul, buka sesi baru di Zafu atau mulai ulang Codex. Lihat [panduan resmi Codex](https://developers.openai.com/codex/skills/).

### Audit tanpa mengubah file

~~~text
$redscale-cutscene Audit CS01 lewat story/scenes.json dan story/cinema.js. Jangan ubah file. Periksa tujuan adegan, akting, kamera, cue, dan pengembalian kontrol. Berikan bukti per temuan dan pisahkan yang belum bisa diverifikasi.
~~~

### Koreksi satu shot

~~~text
$redscale-cutscene Periksa adegan penyelamatan di story/prison-rescue.js. Cari apakah genggaman benar-benar lepas ketika bilah bergerak. Jika terbukti, perbaiki hanya shot terkait. Pertahankan kontak yang disengaja, uji adegan lain yang memakai fungsi sama, lalu tunjukkan hasil sebelum dan sesudah.
~~~

### Penyutradaraan

~~~text
$redscale-cutscene Usulkan dua versi blocking dan kamera untuk cutscene yang sedang kubuka. Ikuti naskah serta aturan Zafu. Teks dan suara game berbahasa Inggris. Bandingkan arah pandangan, siluet, motivasi dan risiko kontinuitas. Tunggu pilihanku sebelum mengubah adegan.
~~~

## Isi rilis

- [Skill Codex](redscale-cutscene-1.0.0.zip) berisi panduan, tiga referensi, metadata dan pemeriksa JSON dengan Python 3. Pemeriksa membutuhkan data lintasan yang sesuai. Ia tidak membaca GLB secara langsung.
- [Runtime Three.js](redscale-runtime-1.0.0.zip) adalah modul opsional dan dua contoh mandiri. Ekstrak lalu buka runtime/a/index.html atau runtime/b/index.html. Jalankan node verify.mjs dari runtime untuk tes tanpa dependensi. Runtime belum diintegrasikan ke game Zafu.
- [Video dan hybrid](redscale-video-1.0.0.zip) berisi reel satu menit dan contoh peralihan dari video ke WebGL. Buka video/index.html.
- [Checksum](SHA256SUMS.txt) untuk memeriksa ketiga ZIP. Pertahankan arsip RC1 sebagai pembanding. Lisensi Three.js disertakan di paket yang memuatnya. Tidak ada lisensi distribusi publik baru.

Untuk repo lain, jalankan dari root repo tujuan menggunakan PowerShell dan sesuaikan lokasi arsip. Hentikan jika skill dengan nama yang sama sudah ada agar perubahan lokal tetap aman.

~~~powershell
$zip = Read-Host 'Lokasi lengkap redscale-cutscene-1.0.0.zip'
if (Test-Path -LiteralPath '.agents/skills/redscale-cutscene') { throw 'Skill sudah ada. Bandingkan versi sebelum mengganti.' }
Expand-Archive -LiteralPath $zip -DestinationPath '.agents/skills'
~~~

## Batas validasi

Versi 1.0.0 menetapkan paket lokal untuk pemakaian dan evaluasi. Dasar akting yang disetujui dipertahankan. Seluruh pengujian game pada rilis ini menggunakan host contoh, tanpa klaim bahwa kampanye Zafu sudah lulus uji. Evaluasi RC terdahulu belum membuktikan peningkatan akurasi agent atas baseline. Performa Android dan panel 60 Hz belum disertifikasi. Jika perlu kembali ke versi sebelumnya, tutup sesi terkait, cadangkan folder skill di luar jalur penemuan, lalu ekstrak arsip skill RC1 ke .agents/skills.
