# T00.10 · Keputusan arsitektur

**Batas kepemilikan.** Repo membawa skill, runtime dan paket riset terpisah. Game memasok renderer, clock, lifecycle input, resolusi aset dan event. Agent produksi menerima deskripsi tugas dan kapabilitas host. Selama pemutaran normal tidak ada persyaratan layanan AI, Blender, atau akses jaringan.

| Lapisan | Keputusan | Cara menguji |
|---|---|---|
| Panduan skill | SKILL.md singkat memilih mode riset, audit read-only, koreksi, penyutradaraan atau ekspor. Muat referensi anatomi hanya untuk kasus terkait | Prompt positif, negatif, prompt ambigu dan permintaan tanpa edit |
| Kontrak proyek | ID proyek, versi skema, meter per unit, up axis, bahasa, profil kualitas, ID rig dan anchor. Cache dengan namespace proyek dan hash input | Dua host terisolasi, A→B→A, folder dipindah dan aset privat tidak ada |
| Runtime | TypeScript strict, ESM, Three.js r180 sebagai baseline dan peer dependency host. Loader dan decoder eksplisit. Satu renderer dan satu jam | Putar berurutan dan seek acak. Bandingkan pose, state dan event |
| Evaluasi | Node untuk fixture, validasi, hash, sampling dan tabel. Mode browser untuk gambar. Clock tetap, seed dan snapshot untuk simulasi stateful | Uji 30/60 Hz, delta tidak teratur, freeze, skip, replay dan rollback |
| Geometri | Mulai dari bidang berbatas dan silinder analitik. BVH hanya untuk kueri kompleks yang tervalidasi. Perbarui mesh terdeformasi | Bandingkan jawaban eksak, edge case dan kontrol mesh terbuka |
| Solver | IK dua ruas, pole stabil, koreksi curl dan twist per profil, biaya temporal, patch reversibel. Bake hanya kandidat terpilih | Bandingkan versi reload terhadap sumber, tolak regresi |
| Produksi | Python/Blender untuk revisi sumber yang diizinkan, FFmpeg untuk video dan atlas. Model ML opsional di luar distribusi | Proyek dapat memutar hasil tanpa seluruh tool produksi |
| Dev dan tes | Vite, Vitest dan Zod menjadi pilihan T01 untuk dev server, unit test dan skema. Playwright untuk uji browser. Catat versi aktual dan lockfile setelah bootstrap | Instalasi bersih dan minimal dua host. Hindari menambahkan dependensi sebelum ada tugasnya |

**Versi alat yang benar-benar dipakai T00.** Node 24.13.1, three 0.180.0, esbuild 0.25.10 dan playwright-core 1.55.0 untuk harness. Python 3.13 dan FFmpeg digunakan untuk packaging dan gambar. Tool diambil dari instalasi lokal yang sudah ada. Tidak ada perubahan dependency di proyek pengguna. Lihat [petunjuk reproduksi](README.md). Versi tersebut mereproduksi eksperimen, bukan jaminan kompatibilitas lintas versi.

**Data minimum satu run.** Input immutable, versi rig/prop, frame rate, urutan layer, parameter solver, kamera, perangkat dan seed. Setiap finding memuat bagian tubuh, jenis cacat, interval, satuan, nilai, ambang, confidence, bukti visual dan alternatif penyebab. Koreksi menyimpan parent hash, fase, perubahan maksimum, residual, metrik regresi, penilaian A/B, biaya dan alasan final. Simpan failure memory serta preferensi pada host yang menyetujuinya. Jangan membawa data proyek lain ke prompt berikutnya.

**Pembagian tahap.** T00 menetapkan batas dan alat acuan. T01 menyiapkan dua host kecil, lockfile serta baseline tanpa skill. T02 membangun player deterministik. T03–T08 menguji solver. T09–T12 integrasi dan ekspor. T13 menguji skill terpasang. T14 membekukan paket. Viewer riset tidak boleh dianggap pemutar produksi atau tes performa GPU.