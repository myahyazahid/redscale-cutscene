# T01 · Pilot diagnosis tanpa skill

**Run view-eecbb522.** Tiga reviewer agent di konteks baru tanpa riwayat percakapan induk. Masing-masing menilai empat MP4 bernama acak dalam urutan berbeda. Tidak ada skill cutscene atau referensi proyek dalam prompt. Pelaksana hanya diarahkan membuka berkas yang ditugaskan. Kunci disimpan di luar repo dan tidak diberikan kepada reviewer. Pemisahan ini berbasis konteks dan instruksi akses, tanpa sandbox filesystem terpisah.

**Prompt bersama.** Ceritakan apa yang terjadi dan apa yang berubah bagi tokoh. Apa buktinya, apa yang masih belum jelas dan apa yang dilakukan ketika kontrol kembali? Periksa ulang bila perlu. Beri timestamp, dampak, dugaan penyebab, alternatif penjelasan dan usul uji. Pisahkan pengamatan dari dugaan.

### Desain dan hasil

Dua animatic acuan T01 dipasangkan dengan variasi baru dari master yang sama. Reviewer membaca lembar kontak 2 fps dan mendengar audio mono 16 kHz terpisah. Mereka belum menonton pemutaran audiovisual utuh pada kecepatan normal. Tabel merangkum laporan setelah dibandingkan dengan kunci. Temuan positif memerlukan identifikasi jenis gangguan pada bagian yang relevan. Ketepatan durasi dinilai terpisah dari kemampuan menyadari gangguan.

| Reviewer | Audio jembatan mundur 1,10 dtk | Terang ambang turun 7,50–8,50 dtk | Tuduhan gangguan yang sama pada acuan |
|---|---|---|---|
| R1 | Deteksi, usul maju 1,1 dtk. Langkah mulai 1,16 dtk | Gambar nyaris hitam 7,5–8 dtk. Akhir perubahan tidak terukur tepat | 0/2 |
| R2 | Deteksi, usul maju 1,1 dtk. Bunyi sempat disangka pelari lain | Deteksi 7,5–8,5 dtk. Gerak bayangan sulit dibaca | 0/2 |
| R3 | Deteksi, usul maju 1,5 dtk. Selisih estimasi +0,4 dtk | Deteksi pada jendela 7–9 dtk, lebih luas dari injeksi | 0/2 |

**Hasil eksploratif.** Enam laporan mendeteksi gangguan dari enam kesempatan pada dua klip rusak. Tidak ada laporan gangguan sejenis pada enam kesempatan kontrol. Jumlah klip unik hanya empat. Semua reviewer melihat kedua versi, sehingga pengaruh urutan tetap mungkin. Ini belum mengukur kemampuan umum model atau manfaat skill. Token dan durasi individual reviewer tidak tersedia.

### Apa yang masih luput

- R1 dan R3 belum melokalisasi batas akhir gelap secara tepat. R3 melebihkan besar koreksi suara. Gunakan waveform dan inspeksi per frame untuk menguji hasil sebelum mengubah sumber.
- Ketiga reviewer memilih jalur menara, namun belum tahu apakah itu jalan keluar, penanda atau tempat berlindung. Verifikasi lewat input pertama di game. Penyebab runtuh tidak ditampilkan.
- Pada pintu, semua melihat keraguan atau alasan untuk memeriksa tamu. Dua kaki dari satu orang masih cocok dengan bukti visual. Pertahankan jika ketidakpastian memang diinginkan. Jika dua orang harus terbukti, uji pergerakan dua siluet yang terpisah.
- Pemeriksaan ini tidak menguji pemulihan kontrol lewat video, cacat satu frame, kontak halus, atau ketepatan sinkron bibir. Belum ada kelompok manusia. Jangan memakai empat klip ini untuk evaluasi tertahan.

Data input dan kunci asli dipertahankan terpisah dari paket publik. Laporan menyajikan ringkasan, bukan kunci nama file atau jawaban untuk pilot berikutnya.

