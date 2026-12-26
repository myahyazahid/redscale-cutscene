# Redscale · Starter resources v01

Ekstrak seluruh ZIP ke direktori tersendiri. Buka **preview.html** dengan Edge atau Chrome desktop yang mendukung WebGL2 dan WebP. Tidak perlu server, npm, akun, atau koneksi internet. Pertahankan models.js dan preview.bundle.js di sebelah halaman. Jika tampilan kosong, periksa dukungan WebGL2 dan pesan konsol. Gunakan drag, zoom, Reframe, Skeleton, slider dan kecepatan 0,25× untuk inspeksi.

## Mulai dengan tiga pengujian

| Urutan | Aset | Tujuan | Batas interpretasi |
|---|---|---|---|
| A | models/rocketbox-female-adult-02.glb | 80 sendi, 30 tulang jari berbobot, 67 nama morph. Petakan Bip01 dan uji curl satu ruas tiap kali | Pose statis, belum ada klip tangan. Perlu MeshoptDecoder dan WebP |
| B | models/studio-accad.glb | 22 sendi, 10 klip mocap dan bentuk segmen berwarna. Putar PickUpBox pada kecepatan normal lalu 0,25× | Rig berhenti di pergelangan. Gunakan untuk kontrol negatif jari dan pengujian gerak tubuh |
| C | models/contact-lab.glb | Permukaan meja Y = 0,75 m, silinder radius 0,022 m dan tinggi 0,24 m, kotak 0,32 × 0,22 × 0,23 m | Fixture terpisah. Posisi prop belum disinkronkan dengan tangan atau mocap |

Model B adalah alat inspeksi dengan segmen kaku, bukan aset karakter final. Gunakan Stand dan Look untuk gerak kecil, PickUpBox, LiftBox dan Crouch untuk koordinasi badan, StandToWalk, WalkToStand, Walk1, WalkTurnLeft90 dan Run untuk transisi. Klip mempertahankan root motion dan belum dibuat seamless loop. Kamera preview mengikuti root secara horizontal. Lompatan saat replay dan offset kaki belum dikoreksi. Jangan gunakan hasil ini sebagai acuan kontak sempurna.

## Integrasi Three.js

Gunakan Three.js 0.180.0 untuk mereproduksi inspeksi. Impor GLTFLoader dari three/addons/loaders/GLTFLoader.js dan MeshoptDecoder dari three/addons/libs/meshopt_decoder.module.js. Panggil loader.setMeshoptDecoder(MeshoptDecoder) sebelum memuat avatar. Untuk mocap mentah gunakan BVHLoader dan periksa skala, offset root dan posisi istirahat. Hindari penerapan langsung track ACCAD pada Bip01. Petakan sendi dan rest pose dahulu. Klip tubuh tidak merekam jari.

Folder mocap berisi 81 file Female1 dan eric1.bvh dari Quick Walk. Lihat inspection.json untuk durasi dan detail rig. Pemeriksaan Node memakai pengganti bitmap untuk memvalidasi geometri tanpa GPU. Ukuran minY merupakan sampel pada 0%, 25%, 50%, 75%, 99% durasi klip, bukan audit tiap frame. Periksa visual dan performa pada perangkat target.

## Reproduksi dan lisensi

Sumber pembuatan fixture dan tes tersedia di tools. Dari root hasil ekstraksi dengan Three.js 0.180.0 tersedia di node_modules, jalankan pada salinan kerja:

```powershell
$three = (Resolve-Path .\node_modules\three).Path
node tools/build.mjs $three
node tools/check.mjs $three
node tools/refresh-preview.cjs
```

Build mengganti dua GLB prosedural. Preview bundle berisi Three.js dan viewer.js. refresh-preview memperbarui data model saja. SHA256SUMS mencatat file versi awal dan akan berubah setelah build ulang.

Lihat credits.txt dan licenses sebelum memakai ulang atau mendistribusikan. Simpan pemberitahuan MIT dan cantumkan kredit ACCAD, tautan CC BY 3.0 serta perubahan yang dibuat. Jangan memasukkan seluruh paket pengembangan ke bundle game. Pilih hanya aset runtime dan pemberitahuan terkait.

## Sumber lanjutan yang tidak dibundel

- [KinemIQ v1.0](https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0) menyediakan mannequin dan 35 animasi GLB CC0 berbasis [Quaternius](https://quaternius.com/packs/universalanimationlibrary.html). Periksa paket spesifik ini karena koleksi lain di situs dapat berlisensi berbeda.
- [100STYLE](https://www.ianxmason.com/100style/) oleh Ian Mason untuk variasi gaya jalan dan lari. Gunakan BVH asli dengan atribusi CC BY 4.0 sesuai halaman sumber.
- [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) untuk variasi proporsi. Avatar lain dalam keluarga rig yang sama tidak menggantikan kebutuhan uji rig berbeda.
- [Bandai Namco Research](https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset) dataset 1 dan 2 berlabel nonkomersial sehingga tidak disertakan.