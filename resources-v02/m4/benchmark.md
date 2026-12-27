# Matriks 42 skenario

Setiap baris punya dua input kontrak sintetis yang diuji oleh benchmark.py. Satu kontrol memenuhi syarat, satu memicu pelanggaran. Seluruh 84 klasifikasi sesuai kunci. Ini menguji logika pada nilai yang sudah tersedia. Pengukuran dari video, mesh atau manusia untuk menyuplai nilai tersebut tidak dilakukan oleh skrip ini. Angka contoh tidak boleh menjadi standar proyek lain. Tidak ada klaim bahwa 42 adegan artistik telah diproduksi atau dikenali agent.

Kolom terakhir menunjukkan bukti terkait yang dapat diperiksa lebih lanjut di repositori. M1 merujuk diagnosis, M2 pilot narasi, M3 kontak atau penyutradaraan, T13 uji jejak dan RC pengujian pemutar. Hubungan ini tidak menjamin injeksi yang persis sama. Tanda minus berarti hanya ada uji data sintetis di sini. Untuk P02, tiga nilai adalah jumlah pemulihan, sisa kunci input dan jumlah sumber audio aktif. Pasangan Q&A agent T13 terpisah dari matriks ini.

| ID | Variabel | Kontrol | Gangguan | Terkait |
|---|---|---|---|---|
| N01 | otherCameraSeconds | 0 | 2 | M1 |
| N02 | visibleCauseFrames | 13 | 0 | M2 |
| N03 | revealSeconds | 7 | 3 | M2 |
| N04 | decisionEndVsCutFrames | -2 | 6 | M1 |
| N05 | distractorToClueLuminance | 0.45 | 2.1 | M1 |
| N06 | listenerTurnDegrees | 21 | 0 | M3 |
| N07 | knockSNRdB | 11 | -6 | M2 |
| N08 | captionIdentityAtSeconds | 9 | 1 | M2 |
| N09 | captionClueOverlapFraction | 0 | 0.7 | M2 |
| N10 | inputRouteDot | 0.9 | -1 | M2 |
| N11 | archiveRewardDelta | 0 | 1 | RC |
| N12 | chairMinusFaceFrame | 40 | -40 | M1 |
| R01 | handLabels | ['L', 'R'] | ['R', 'L'] | M1 |
| R02 | elbowPoleDot | 0.99 | -0.97 | M3 |
| R03 | twistLayers | [18, 12] | [30, 30] | - |
| R04 | distalWeights | [0.8, 0.4, 0.1] | [0.8, 0.4, 0] | M3 |
| H01 | palmHeightMm | [1, 0, 1] | [1, -30, 1] | M3 |
| H02 | oppositionBeforeLift | True | False | M3 |
| H03 | lipRimMm | 0.6 | 24 | M3 |
| H04 | paperGrip | pinch | power | - |
| H05 | handleAnchorMm | [1, 1] | [1, 38] | M3 |
| H06 | supportMinusReleaseFrames | -3 | 6 | M3 |
| L01 | plantMm | [50, 50.3, 50] | [50, 100, 50] | M3 |
| L02 | rootMm | [0, 15, 29] | [0, 120, 29] | M1 |
| L03 | shoeMinusStepMm | 0 | -9 | - |
| L04 | contactApexGapMm | 0 | 15 | - |
| B01 | seatGapMm | 1 | 37 | - |
| B02 | preLiftHipDropMm | 72 | 0 | - |
| B03 | targetOverReach | 0.95 | 1.13 | M3 |
| B04 | kneeMinusFloorMm | 1 | -16 | - |
| I01 | palmSeparationMm | 1 | 55 | - |
| I02 | ownersPerFrame | [1, 1, 1] | [1, 2, 1] | - |
| I03 | torsoIntrusionMm | 0 | 34 | - |
| I04 | impactPeakFraction | 1 | 0.1 | - |
| A01 | listenerResponseFrames | 9 | 0 | - |
| A02 | protectedTremorPeakMm | 4 | 0 | T13 |
| A03 | gazeMinusCueFrames | 3 | -8 | M1 |
| C01 | axisSide | [1, 1, 1] | [1, -1, 1] | M3 |
| C02 | cameraClearanceMm | 75 | -5 | M3 |
| C03 | holdingHand | ['L', 'L'] | ['L', 'R'] | - |
| P01 | frameTimesMs | [33, 35, 34] | [33, 151, 34] | RC |
| P02 | exit | [1, 0, 0] | [2, 1, 4] | RC |
