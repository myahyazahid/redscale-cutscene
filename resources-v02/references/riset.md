# Riset terapan untuk produksi cutscene

Temuan sumber dan eksperimen lokal dipisahkan di bawah. Materi GDC merujuk ringkasan sesi publik. Lihat juga [analisis gerak T00](../../riset-v02/README.md). Angka waktu dalam paket adalah pilihan penyutradaraan untuk diuji.

## Keputusan cerita sebelum memilih kamera

[Sesi Naughty Dog tentang aksi interaktif](https://www.gdcvault.com/play/1012441/Creating-the-Active-Cinematic-Experience) membahas bagaimana hubungan dengan sekutu mendukung keterlibatan pada aksi. [Studi lingkungan](https://www.gdcvault.com/play/1012696/) membahas petunjuk ruang untuk menyimpulkan peristiwa. Coba Jalur putus tanpa cut, biarkan pemain tetap menggerakkan kamera. Catat pemain yang melihat runtuhnya papan, menemukan tujuan dan tetap merasa memegang kendali. Jika petunjuk terlewat, uji perubahan siluet menara dan arah suara secara terpisah sebelum mengunci kamera.

## Editing, perhatian dan perspektif

[Eksperimen Magliano dan Zacks](https://pubmed.ncbi.nlm.nih.gov/21972849/) memisahkan batas aksi dari perubahan ruang dan waktu. Tanyakan kapan keputusan berubah setelah melihat versi cut normal dan versi tanpa shot kedua. Bila penonton hanya ingat kerusakan tetapi tidak melihat arah baru, uji durasi shot akhir. Bandingkan sudut vertikal 33° dan 54° dengan menyamakan tinggi tokoh pada layar melalui jarak kamera. Ukur keterlihatan jalan dan ruang pandang di depan wajah. Sudut sempit dapat memisahkan reaksi dari penyebabnya. Lihat [kamera perspektif Three.js](https://threejs.org/docs/pages/PerspectiveCamera).

## Penampilan tokoh dan tubuh

[100STYLE](https://www.ianxmason.com/100style/) menggunakan pemeran yang sama untuk banyak variasi gerak. Bandingkan Neutral, Proud, Angry dan Depressed saat diam dan maju. Samakan tampilan kamera dan ketinggian gambar. Tandai durasi langkah, ayunan lengan, kemiringan dada serta jeda sebelum berangkat. Nama gaya menyatakan arahan perekaman. Jangan menebak keadaan mental seseorang dari gaya berjalan. Bandingkan hasil dengan rekaman lain untuk menguji pengaruh proporsi atau pemeran.

[Motion matching](https://www.gdcvault.com/play/1022985) mempertimbangkan pose dan jalur tujuan. Untuk sambungan berlari ke berhenti, pilih kandidat berdasarkan tumpuan dan arah berikutnya. Ukur pergeseran kaki dalam koordinat dunia saat stance, lalu cek dari kamera pemain. Dua rig sederhana di sini punya hierarki serupa sehingga belum cukup untuk menyimpulkan retarget berhasil.

## Mata, giliran bicara dan ekspresi

[Panduan Animation Mentor](https://www.animationmentor.com/blog/tutorial-animate-blinks-eye-movement/) membahas motivasi kedipan serta perubahan fokus. [Dokumentasi viseme](https://learn.microsoft.com/azure/ai-services/speech-service/how-to-speech-synthesis-viseme) menjelaskan hubungan suara dan bentuk mulut. Uji satu kontrol pada satu waktu di inspect.html. Untuk penjaga, coba pandangan turun ke celah, alis asimetris lalu tahan sebelum menjawab. Bandingkan dengan pose netral tanpa mengubah kalimat. Pertahankan kendali kedipan secara terpisah. Pose bibir yang tersedia adalah contoh artikulasi dan belum disinkronkan ke WAV.

## Audio, teks dan bahasa

[Studi pencampuran audio](https://gdcvault.com/play/1021246/Aural-Immersion-Audio-Technology-in) memprioritaskan informasi taktis serta dialog. [XAG 104](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/104) menyertakan bunyi nonverbal yang membawa informasi. Periksa ketukan dengan speaker kecil lalu tanpa suara. Bandingkan label netral dengan variasi spoiler. Pada host B, teks Inggris mengiringi rekaman Indonesia. Uji pengenalan sumber dan informasi yang belum boleh terungkap. Sediakan [pemutaran ulang informasi](https://gameaccessibilityguidelines.com/allow-all-narrative-and-instructions-to-be-replayed/) tanpa memicu ulang konsekuensi permainan.

## Cahaya, VFX dan performa

[Panduan warna Three.js](https://threejs.org/manual/pages/color-management.html) menjelaskan perbedaan ruang kerja dan keluaran. Pertahankan keluaran sRGB dan pencahayaan tetap saat membandingkan pose. Periksa siluet dengan ukuran tampilan kecil, lalu uji pengaruh bayangan dan kabut. Di jembatan, 24 pecahan mengikuti lintasan analitik setelah kerusakan. Uji tanpa pecahan untuk melihat apakah arah jatuh tetap terbaca. Jangan menganggap animasi balistik ini simulasi tumbukan. Ukur biaya bayangan dan partikel secara terpisah di perangkat target.

## Jam adegan dan pengulangan

[AnimationMixer](https://threejs.org/docs/pages/AnimationMixer) mendukung evaluasi waktu klip. [AudioBufferSourceNode.start](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/start) membedakan jadwal mulai dan offset dalam buffer. Saat seek, hentikan sumber aktif. Saat melanjutkan, buat sumber baru dengan offset dari jam adegan. Periksa urutan 0 → 4 → 1 → 4, replay dan skip. Uji saat tab kehilangan fokus masih diperlukan. Bandingkan frame yang didekode dengan preview karena pemutar ekspor dan browser memakai jalur berbeda.

