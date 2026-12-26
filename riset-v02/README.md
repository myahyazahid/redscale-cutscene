# Apa yang berubah setelah pemain menonton?

[Rancangan produk](../PRD.md) · [Tahapan](../TAHAPAN.md) · [Hasil 57 klip](gerak.csv) · [Lembar uji](uji.md)

## Keputusan sebelum membuat shot

Tulis satu kalimat dari sisi pemain. Contoh, “Tadinya aku mau menyeberang. Setelah melihat relnya putus, aku akan mencari jalan lewat menara.” Untuk adegan emosional, perubahan bisa berupa rasa percaya, kecurigaan atau duka. Tidak semua adegan perlu memberi misi. Catat pula satu hal yang masih boleh ambigu.

Coba hilangkan cutscene. Jika pemain sudah mendapatkan pengalaman yang sama sambil bergerak, uji penyampaian di dalam permainan. Bila urutan pandang menentukan arti, coba arahkan kamera sebentar. Ambil kontrol penuh jika komposisi, waktu atau ekspresi yang diperlukan sulit dijaga sambil bermain. Bandingkan hasil dan biaya kehilangan kendali. Ini hipotesis desain Redscale. [Studi produksi Naughty Dog](https://www.gdcvault.com/play/1012441/Creating-the-Active-Cinematic-Experience) menghubungkan kepedulian terhadap rekan dengan aksi yang dimainkan. [Sesi tentang cerita lewat lingkungan](https://www.gdcvault.com/play/1012696/) membahas pemain yang menyimpulkan peristiwa dari ruang.

## Dari riset ke keputusan penyutradaraan

### 1. Siapa tahu apa, dan kapan?

Pisahkan pengetahuan pemain, tokoh dan lawan per momen. Untuk ketegangan, perlihatkan ancaman kepada pemain saat tokoh masih tenang. Untuk kejutan, sembunyikan ancaman sampai keduanya melihat. Pada versi pertama, pantulan yang mengungkap ancaman bisa membantu. Pada versi kedua, pantulan yang sama bisa merusak adegan. Periksa bayangan, caption, nama pembicara dan suara yang terdengar sebelum gambar. Uji dengan penonton berbeda karena kejutan hanya bisa dilihat pertama kali sekali.

### 2. Ruang, cahaya dan perhatian

Buat denah dengan posisi awal pemain, tujuan lama, perubahan lingkungan dan tujuan baru. Tentukan bagian gambar yang harus ditemukan sebelum cut berikutnya. [Pembahasan komposisi dan cahaya di Game Developer](https://media.gdcvault.com/GD_Mag_Archives/GDM_March_2002.pdf#page=16) memberi alasan menguji cahaya sebagai pengarah perhatian. Bandingkan versi dengan dan tanpa sumber bergerak yang mengalihkan fokus. Pertahankan exposure serta durasi. Minta penonton menunjuk lokasi petunjuk pada frame tanpa label setelah pemutaran. Ini ukuran ingatan lokasi, bukan rekaman gerak mata. Jika versi gelap gagal, uji siluet dan ruang negatif sebelum menambah panah. Periksa ulang saat bayangan dimatikan dan teks diperbesar.

### 3. Potongan, ritme dan sebab akibat

[Magliano dan Zacks](https://pubmed.ncbi.nlm.nih.gov/21972849/) membedakan perubahan ruang/waktu dan perubahan aksi saat meneliti bagaimana penonton membagi film menjadi peristiwa. Transfer ke game masih perlu diuji. Tandai setiap cut dengan aksi yang berlanjut, perpindahan tempat, lompatan waktu dan perubahan tujuan. Bandingkan satu shot utuh dengan versi yang memotong pada perubahan keputusan. Tanyakan apa yang menyebabkan tokoh berbalik. Jika urutan faktanya benar tetapi motifnya salah, kembalikan momen tokoh melihat sebab sebelum memperpanjang seluruh adegan. Untuk elipsis yang disengaja, catat bagian yang memang harus disimpulkan.

### 4. Tubuh dan perpindahan kendali

[Sesi Ubisoft tentang motion matching](https://www.gdcvault.com/play/1022985) mempertimbangkan pose kini dan rencana gerak ke depan. Untuk prototipe, bandingkan klip dengan arah masuk, laju, kaki penumpu dan arah tujuan yang sesuai. Uji sambungan dengan input maju dan belok. Bandingkan arah gerak di layar, rotasi kamera dan kendali pada detik pertama setelah adegan. Jangan mengunci kamera tambahan hanya untuk menutupi ketidaksesuaian.

**Eksperimen lokal.** Jalankan `python riset-v02/gerak.py` dari root. [Skrip](gerak.py) membaca semua 57 BVH seri B/C dari [paket ACCAD](../resources-v01/README.md). Jumlahkan jarak XZ Hips antarframe. Ambil frame pertama yang mencapai 10%, 50%, 90% lintasan dan sampel tengah dibulatkan ke bawah. Durasi antar sampel pertama dan terakhir adalah (N−1) × interval.

| Klip | Durasi | Waktu mencapai 90% lintasan | Lintasan saat separuh waktu |
|---|---:|---:|---:|
| B01 StandToWalk | 6,23 dtk | 5,50 dtk | 36,6% |
| B02 WalkToStand | 5,50 dtk | 3,67 dtk | 67,7% |
| B02 WalkToStandT2 | 4,90 dtk | 3,43 dtk | 65,0% |
| C02 RunToStand | 4,97 dtk | 1,43 dtk | 98,1% |
| C05 WalkToRun | 5,17 dtk | 5,00 dtk | 15,6% |

Pada C02 dan C05 durasi hampir sama. Memasang cut pada 50% durasi menghasilkan fase perpindahan yang sangat berbeda. Pada B15 WalkTurnAround180, jarak lurus awal–akhir hanya 1,5% panjang lintasan. Dua pose ujung bisa menyembunyikan perjalanan jauh. Untuk T03, pratinjau C02 di sekitar 1,43 detik dan kedua B02 di sekitar 3,67 dan 3,43 detik. Cari kapan tumpuan, arah kepala dan niat berubah. T90 hanya penunjuk pencarian. Ayunan panggul dan jeda bawaan rekaman ikut terhitung. Data satu seri pemeran tidak menentukan waktu cut ideal, kontak kaki, emosi atau kualitas blend.

### 5. Akting dua arah dan dialog bercabang

[Paparan CD Projekt Red](https://www.gdcvault.com/play/1022988/) menempatkan dialog dalam produksi cerita nonlinier. Untuk tiap baris, catat apa yang diinginkan pembicara dan apa yang berubah pada pendengar. Buat dua pengambilan dengan kalimat sama. Pada versi percaya, pendengar berangkat sebelum kalimat selesai. Pada versi curiga, ia memeriksa sumber dulu. Perlihatkan pendengar saat keputusan terjadi. Nilai apakah hubungan terbaca tanpa memperlihatkan teks arahan. Sesudah percabangan, periksa apakah lokasi, emosi dan informasi yang diketahui masuk akal pada shot bersama. Jika durasi terjemahan bertambah, pindahkan jeda atau tahan reaksi dan uji kembali pergantian giliran.

### 6. Suara sebagai pembawa cerita dan akses informasi

[Studi audio Naughty Dog](https://gdcvault.com/play/1021246/Aural-Immersion-Audio-Technology-in) membahas kejelasan dialog, informasi taktis dan perubahan campuran menurut kondisi permainan. Pisahkan suara latar, sumber ancaman dan ucapan. Saat keduanya bersaing, geser onset atau turunkan lapisan yang tidak penting. Bandingkan hasil lewat speaker kecil dan headphone. Tanyakan sumber serta arti bunyi, jangan hanya cek apakah event terpanggil.

[XAG 104](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/104) mencakup informasi nonverbal dalam caption. Uji versi bisu dengan caption, versi suara penuh serta teks panjang. Tulis “[ketukan dari balik pintu]” bila identitas pengetuk masih rahasia. Jangan mengungkap nama lebih awal. Sediakan ringkasan atau [kesempatan memutar ulang informasi](https://gameaccessibilityguidelines.com/allow-all-narrative-and-instructions-to-be-replayed/). Setelah skip, uji apakah tujuan masih bisa ditemukan. Replay dari arsip tidak memberi hadiah ulang atau memundurkan progres.

## Urutan perbaikan

Jika pemain salah memahami tujuan, periksa dulu apa yang terlihat dan terdengar, urutan sebab dan respons, lalu framing, blocking dan durasi. Jika tujuan terbaca tetapi karakter terasa tak meyakinkan, periksa pilihan akting, tumpuan, tatapan dan napas. Naikkan detail kontak menjadi prioritas bila membawa cerita, misalnya tangan yang sengaja gagal meraih pertolongan. Gangguan kritis pada kontrol atau akses informasi selalu ditangani sendiri. Skor anatomi tinggi tidak menutupi kegagalan tersebut.

Rujukan GDC di atas memakai ringkasan sesi publik. Rancangan uji dan urutan perbaikan adalah usulan lokal. Pengukuran BVH sudah dijalankan. Belum ada hasil pemahaman penonton atau uji gameplay dari skenario ini.
