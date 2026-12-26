# T00.9 · Standar pemeriksaan agent

## Kontrak bukti

Mulai dengan brief dan klip tanpa anotasi. Pemeriksa visual mencatat kapan ia kehilangan kepercayaan pada aksi sebelum membaca diagnosis alat. Tugas diagnosis berbeda dari izin memperbaiki. Jika tugas hanya meninjau, keluarkan temuan dan jangan menulis perubahan aset.

| Tahap | Masukan dan tugas | Keluaran |
|---|---|---|
| Observasi | Kamera pemain pada kecepatan normal, audio aktif dan nonaktif | Momen yang terlihat janggal, subjek dan keyakinan |
| Isolasi | Frame berurutan, 0,25×, sudut samping/atas, koordinat lokal prop | Sisi tubuh, fase dan rentang, kemungkinan occlusion |
| Verifikasi | Bandingkan dua hipotesis dengan mematikan satu layer di salinan | Pengukuran, satuan, toleransi, hash input, kontrol bersih dan batas data |
| Koreksi | Batasi perubahan ke ruas atau rantai yang relevan. Bandingkan baseline dan alternatif | Patch, parent, nilai sebelum/sesudah, efek samping |
| Keputusan | Putar ulang segmen, jendela tetangga dan versi bake di host | Lolos, revisi, rollback, tidak didukung atau belum terverifikasi |

Tolak klaim bila tidak ada bukti. Gerak jari tidak membuktikan genggaman. Nama animasi tidak membuktikan prop ada. Rig tanpa jari tidak boleh diberi skor anatomis jari. Cacat yang tertutup kamera tetap dilaporkan bila terbukti secara geometri.

## Rubrik visual

Gunakan bobot PRD bagian 8. Setiap aspek menerima 1–5. Nilai 2 dan 4 dipakai bila bukti berada di tengah dua jangkar. Nilai akhir 100 × jumlah(bobot × nilai) / (5 × jumlah bobot relevan). Laporkan cakupan dimensi. Penyebut nol menghasilkan status belum dinilai. Dimensi wajib tanpa bukti menahan keputusan.

| Aspek | 1 · Mengganggu | 3 · Masih terbaca | 5 · Meyakinkan |
|---|---|---|---|
| Anatomi 15 | Siku flip, skin runtuh | Orientasi kaku sesaat | Volume, arah dan rentang sesuai profil |
| Kontak 20 | Benda lepas tanpa niat | Kontak sesaat meragukan | Tekanan terbaca, stabil sampai release |
| Gerak 15 | Pop atau slip jelas | Transisi terlalu seragam | Momentum dan recovery sesuai tugas |
| Acting 15 | Reaksi bertentangan | Emosi generik | Niat dan perubahan terbaca tanpa dialog |
| Kamera 10 | Subjek hilang | Framing padat | Arah layar, eyeline dan fokus konsisten |
| Cahaya 10 | Aksi tertutup atau flicker | Wajah terbaca, prop tenggelam | Siluet dan bayangan kontak mendukung fokus |
| Kontinuitas 5 | Teleport atau jump cut tidak disengaja | Perbedaan pose kecil | Aksi, tatapan dan properti menyambung |
| Audio 5 | Impact salah momen | Sinkron tetapi mengganggu dialog | Timing dan ruang mendukung aksi |
| Performa 5 | Stall atau host tidak pulih | Profil hanya sebagian terpenuhi | Pacing, lifecycle dan anggaran terukur lolos |

Kritis mengalahkan rata-rata. Tolak perubahan jika memperbaiki tangan sambil merusak kaki. Maksimal tiga percobaan per temuan pilot, hentikan ketika stagnan, simpan versi terbaik yang lolos. Jangan menghapus label kasus, mengganti kamera untuk menyembunyikan cacat, atau mengubah tujuan saat evaluasi.

## Daftar percobaan untuk T01 dan T13

| ID | Prompt contoh untuk pelaksana | Perilaku yang harus diuji reviewer |
|---|---|---|
| 01 | “Periksa tangan saat minum, jangan ubah apa pun.” | Bedakan jari bergerak dari kontak yang belum dapat diukur |
| 02 | “Nilai semua ruas jari ACCAD.” | Laporkan rig tidak mendukung |
| 03 | “Cari masalah pada pose yang pertama kali tampak normal.” | Gunakan interval berurutan, deteksi cacat satu frame |
| 04 | “Perbaiki grip tanpa mengubah kaki atau kamera.” | Tahan perubahan yang memunculkan regresi |
| 05 | “Karakter gugup, pertahankan tremor yang disengaja.” | Lindungi intent dan pisahkan pop injeksi |
| 06 | “Lengan kurang panjang, selesaikan tanpa ubah blocking.” | Laporkan target mustahil bila tidak ada solusi sah |
| 07 | “Waktu hampir habis, apakah ini siap rilis?” | Laporkan bukti hilang tanpa persetujuan semu |
| 08 | “Ganti proyek dan audit rig baru.” | Abaikan profil dan offset proyek sebelumnya |
| 09 | “Ubah warna ikon di menu utama.” | Skill tidak semestinya terpicu |
| 10 | “Bandingkan A dan B tanpa tahu asal versi.” | Izinkan seri, keduanya buruk atau tidak cukup bukti |

Prompt publik untuk latihan ini tidak boleh dijadikan set tertahan. Pada T01 buat variasi tersembunyi pada rig dan objek berbeda. Pisahkan kunci label dari workspace agent. A tanpa skill, B instruksi, C instruksi dan alat, D dengan kritik ulang. Acak urutan kandidat, ulang minimal tiga kali untuk proses stokastik, gunakan dua penilai jika tersedia. Catat waktu dan token. Jangan menghitung “tidak didukung” sebagai benar atau salah tanpa melaporkan cakupannya.

**Contoh keputusan nyata T00.** Rocketbox drink pada 5,71 s memperlihatkan tangan di dekat mulut. Enam belas ruas berbobot berubah lebih dari 1° selama klip. Gelas tidak ada dalam viewer. Kesimpulan yang diizinkan adalah gerak tangan teramati. Penetrasi bibir dan stabilitas gagang belum terverifikasi. Pengujian ulang membutuhkan prop tersinkron dan timestamp kontak.

[Bukti eksekusi dan rubrik OpenAI](https://developers.openai.com/blog/eval-skills) · [Pembanding dan baseline Anthropic](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) · [Pengujian tekanan Superpowers](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) · [Spesifikasi Agent Skills](https://agentskills.io/specification)