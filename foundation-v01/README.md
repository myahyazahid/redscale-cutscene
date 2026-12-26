# Redscale Cutscene · T00 · Fondasi v01

[PRD](../PRD.md) · [Tahapan](../TAHAPAN.md) · [Buka viewer offline](review.html) · [Atlas tangan](atlas.jpg) · [Bukti rig](proof.jpg) · [Kredit](NOTICES.md)

**Mulai dalam lima menit.** Ekstrak paket lengkap. Buka review.html di Edge atau Chrome, pilih Rocketbox → drink → Tangan kanan → Samping. Jeda di 5,71 s lalu aktifkan Skeleton. Bandingkan dengan KinemIQ → Action_pick_up_from_a_table pada 0,38 s dan ACCAD → PickUpBox pada 3,01 s. Seret untuk orbit. Viewer tidak memerlukan server atau unduhan tambahan. Kamera mengikuti target dan gerakan diulang. Diskontinuitas loop bukan bukti cacat sumber.

| Navigasi | Isi |
|---|---|
| [Biomekanika](biomekanika.md) dan [profil pegangan](grasp-profiles.json) | Kalibrasi, tumpuan, diagnosis sendi, fase kontak, sepuluh profil konseptual |
| [Acting dan kamera](acting-kamera.md) | Dua belas prinsip, pengecualian gaya, latihan, contoh shot list dan kontinuitas |
| [Evaluasi](evaluasi.md) | Tingkat bukti, rubrik 1–5, A/B, tekanan dan batas klaim agent |
| [Arsitektur](arsitektur.md) | Pemisahan skill, produksi dan runtime Three.js, pilihan stack |
| [Audit mesin](audit.json) | Durasi, jumlah tulang, ruas berbobot bergerak, nama target tidak ditemukan |
| [Inventaris hak pakai](NOTICES.md) | Lisensi, sumber, atribusi dan perubahan |

## Temuan terukur

| Rig | Sendi | Ruas jari berbobot | Klip yang diuji | Klip dengan perubahan jari |
|---|---:|---:|---:|---:|
| Rocketbox Adult 02 | 80 | 30 | 25 | 20 |
| KinemIQ | 66 | 30 | 35 | 32 |
| Studio ACCAD | 22 | 0 | 10 | 0 |

Perubahan berarti setidaknya satu ruas berbobot berubah lebih dari 1° relatif key pertama, berdasarkan quaternion lokal. Nilai ini menyaring gerak kecil dan belum menjadi ambang naturalitas. Tidak ada nama target yang hilang. Sebanyak 70 klip disampel pada 0%, 25%, 50%, 75% dan 99,9% durasi untuk memeriksa matriks hingga. Loader Node mengganti bitmap dengan stub, sedangkan uji Edge melakukan render WebGL. Sebanyak 82 BVH juga berhasil diparsing terpisah, termasuk sumber sepuluh klip ACCAD. Jangan menjumlahkan duplikat sebagai motion baru.

**Uji visual.** Edge 159.0.4402.78 headless dengan SwiftShader membuka review.html dan preview.html lama. Pergantian tiga rig, jumlah pilihan, slider serta fokus tangan dan overlay pada viewer baru diuji. Periksa [montase](proof.jpg). Ini bukan pengukuran FPS perangkat. Belum semua 70 klip dinilai secara artistik.

### Membaca atlas

![Enam pose dari kamera tubuh, sisi tangan dan atas](atlas.jpg)

Kolom menunjukkan tubuh, sisi atau sudut miring, dan atas. Urutan dari atas ke bawah:

1. Rocketbox drink, 5,71 s, kanan. Ruang di depan wajah dan posisi ibu jari.
2. Rocketbox phone_text, 10,27 s, kanan. Aperture kecil dan orientasi telapak.
3. Rocketbox newspaper, 4,15 s, kanan. Contoh oklusi dari atas. Gunakan sudut tambahan sebelum menyimpulkan genggaman.
4. Rocketbox knock_door, 1,27 s, kanan. Bedakan kepalan untuk mengetuk dari pegangan.
5. KinemIQ Action_pick_up_from_a_table, 0,38 s, kiri. Tinjau bukaan jari saat meraih.
6. KinemIQ Block_with_the_sword, 0,66 s, kanan. Periksa perubahan arah forearm dan kepalan.

Klip direkam tanpa prop tambahan. Atlas dan sepuluh profil membantu membuat hipotesis. Tidak ada klaim bahwa seluruh tipe pegangan sudah memiliki contoh gerak berlabel atau ground truth kontak. T01 menyiapkan pasangan benar/rusak, sinkronisasi objek dan baseline agent. T00 tidak memasang skill ke Codex.

## Reproduksi opsional

Untuk menonton, cukup buka review.html. Untuk menghasilkan ulang bukti gunakan salinan kerja yang berisi foundation-v01 dan resources-v01 berdampingan. Jalankan dari foundation-v01 menggunakan Node 24 dan Edge desktop. Perintah npm berikut hanya diperlukan bila dependensi lokal belum tersedia.

```powershell
npm install --no-save --no-package-lock three@0.180.0 esbuild@0.25.10 playwright-core@1.55.0
node audit.mjs
node bundle.cjs
node smoke.cjs
```

Audit menulis audit.json, bundler memperbarui data.js dan review.bundle.js. Smoke test menghasilkan screenshot di direktori kerja dengan profil browser sementara. Jalankan pada salinan agar checksum distribusi tidak berubah. Gunakan data.js hanya untuk pemeriksaan offline. Runtime game harus memilih aset yang diperlukan. Repo tujuan tetap dapat dipakai tanpa Zafu.