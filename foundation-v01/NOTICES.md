# T00.11 · Inventaris hak pakai dan sumber

Pemeriksaan 26 Desember 2026. Pemberitahuan ini berlaku juga untuk salinan model dalam data.js, tangkapan layar dan atlas. Pertahankan seluruh pemberitahuan yang sesuai pada hasil turunannya. Paket riset bukan isi otomatis bundle produksi.

| Berkas | Penerbit dan asal | Ketentuan dan perubahan |
|---|---|---|
| rocketbox/rocketbox-anims-female.glb dan avatar Female_Adult_02.mid di resources-v01 | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), Copyright (c) 2020 Microsoft. [Konversi ch-bas](https://github.com/ch-bas/rocketbox-threejs) | MIT. Pertahankan [pemberitahuan lengkap](rocketbox/LICENSE-ROCKETBOX.md) dan [credits](rocketbox/CREDITS.md). Hanya bank animasi perempuan disalin dari ZIP. Metadata index asli juga menyebut paket laki-laki yang tidak dibundel |
| kinemiq/KinemIQ_Mannequin.glb dan 35 GLB | [KinemIQ v1.0](https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0), gerak dari [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) | [CC0 1.0](kinemiq/LICENSE). Kredit diapresiasi. Lihat [deklarasi di dalam ZIP](kinemiq/README.txt). Cakupan hanya paket ini |
| resources-v01/mocap dan studio-accad.glb | [Open Motion Project by ACCAD/The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Raw BVH utuh. Sepuluh motion dipilih, diubah ke glTF, disesuaikan skala dan root serta dipasang ke mannequin baru. Cantumkan sumber, perubahan, atribusi dan tautan lisensi |
| contact-lab.glb | Fixture prosedural Redscale dalam paket awal | Tidak ada model komersial eksternal. Jangan menganggap materi proyek otomatis berlisensi CC0 |
| review.bundle.js, preview.bundle.js | [Three.js r180](https://github.com/mrdoob/three.js/blob/r180/LICENSE), [meshoptimizer](https://github.com/zeux/meshoptimizer/blob/v0.22/LICENSE.md) | Komponen MIT. Pertahankan [lisensi Three.js](../resources-v01/licenses/three.txt) dan [lisensi decoder](../resources-v01/licenses/meshoptimizer.txt) |

**Kredit siap disalin bila memakai materi terkait**

> Motion adapted from the Open Motion Project by ACCAD/The Ohio State University (https://accad.osu.edu/research/motion-lab/mocap-system-and-data), CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Selected BVH recordings were rescaled, root-adjusted, converted to glTF and applied to a segmented mannequin. Microsoft Rocketbox © 2020 Microsoft, MIT, converted by ch-bas. Additional animations by Quaternius and KinemIQ, CC0 1.0.

Untuk MIT, sertakan juga teks lisensi lengkap. Sesuaikan daftar dan keterangan perubahan dengan aset yang benar-benar dikirim. Jangan mengklaim dukungan dari pemegang hak. Hak atas merek, citra individu dan penggunaan di luar cakupan lisensi perlu dinilai terpisah sesuai rilis.

## Bukti sumber

Hash di bawah sama dengan digest SHA-256 yang dibaca dari API GitHub saat pengambilan. Keduanya merujuk arsip asli sebelum ekstraksi, bukan hasil ZIP gabungan.

- [Rocketbox v0.3.0](https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.3.0/rocketbox-threejs-animations.zip) — 7a7393b4a99b693ed82b77b6f24e0bed4c73ed591253f4b87b5b5aaf144e1d63
- [KinemIQ v1.0](https://github.com/Kinemiq/free-game-animations/releases/download/v1.0/KinemIQ_Free_Animations_CC0_GLB.zip) — 64ca5ab4a92c9da079c5e88ca509391b0a58a24ccf2a1307b16e2f0fc6b23ffc

Paket lama lulus 98 checksum tetapi dua file MIT keliru menyebut penulis Three.js. Salinan pembaruan memakai pemberitahuan Rocketbox dari distribusi dan meshoptimizer dengan nama Arseny Kapoulkine, serta teks asli Three.js r180. SHA256SUMS diperbarui. Tidak ada perubahan byte pada GLB atau BVH lama.

Tidak ada bobot MANO, SMPL, MotionCritic, ContactOpt, 100STYLE, Bandai Namco atau aset Zafu di paket ini. Referensi penelitian tidak memberi izin redistribusi model maupun dataset. Aset lama ditelusuri melalui kredit, sumber dan hash lokal. Hash lokal tidak membuktikan keaslian dari penerbit.