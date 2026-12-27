# RC1 · Verifikasi dari ZIP runtime

- [msedge 159.0.4402.78](evidence/hosts/msedge.json) · A → B → A, 45 titik skip, simulasi aset, audio, jeda, resize, pembatalan dan tiga seri pelepasan resource lulus.
- [chrome 159.0.8154.113](evidence/hosts/chrome.json) · A → B → A, 45 titik skip, simulasi aset, audio, jeda, resize, pembatalan dan tiga seri pelepasan resource lulus.
- [firefox 141.0](evidence/hosts/firefox.json) · A → B → A, 45 titik skip, simulasi aset, audio, jeda, resize, pembatalan dan tiga seri pelepasan resource lulus.

## Edge · 1280 × 720 · sasaran 30 fps

ANGLE (Intel, Intel(R) UHD Graphics (0x0000468B) Direct3D11 vs_5_0 ps_5_0, D3D11)

Satu reload per klip dan host, disusul tiga pemutaran hangat. Nomor 0 berarti reload. Cache driver tidak dikosongkan. Waktu dalam ms. Masuk sampai panggilan render pertama, keluar adalah pemulihan di CPU. Pengukuran interval memakai pergantian indeks yang diamati requestAnimationFrame. FPS dihitung dari pose unik per durasi film. Ini tidak mengukur presentasi panel atau waktu GPU.

| Host | Klip | Putar | FPS | p50 | p95 | p99 | Maks | ≥100 | Hilang | Masuk | Keluar |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a | gate | 0 | 30 | 34.7 | 35 | 35.4 | 35.6 | 0 | 0 | 649.3 | 15 |
| a | gate | 1 | 30 | 34.6 | 35.4 | 35.9 | 41.5 | 0 | 0 | 181.7 | 2.7 |
| a | gate | 2 | 29.85 | 34.7 | 34.8 | 41.6 | 76.5 | 0 | 2 | 115.5 | 2.3 |
| a | gate | 3 | 30 | 34.7 | 34.9 | 35 | 35.5 | 0 | 0 | 118.7 | 1.2 |
| a | door | 0 | 30 | 34.7 | 34.9 | 34.9 | 41.6 | 0 | 0 | 223.5 | 0.5 |
| a | door | 1 | 30 | 34.7 | 34.9 | 34.9 | 35 | 0 | 0 | 67.5 | 1.2 |
| a | door | 2 | 30 | 34.7 | 35.4 | 35.8 | 41.7 | 0 | 0 | 83.5 | 1.2 |
| a | door | 3 | 30 | 34.7 | 35.2 | 35.5 | 41.8 | 0 | 0 | 80.3 | 0.8 |
| b | gate | 0 | 29.62 | 34.7 | 35.1 | 68.1 | 90.5 | 0 | 5 | 162.7 | 2 |
| b | gate | 1 | 30 | 34.7 | 34.8 | 35 | 37.7 | 0 | 0 | 91.1 | 1.3 |
| b | gate | 2 | 30 | 34.7 | 34.9 | 35 | 62.4 | 0 | 0 | 110.7 | 0.9 |
| b | gate | 3 | 30 | 34.7 | 34.8 | 35 | 37.2 | 0 | 0 | 110.8 | 1 |
| b | door | 0 | 29.93 | 34.7 | 35 | 36.4 | 76.4 | 0 | 1 | 105.7 | 0.8 |
| b | door | 1 | 30 | 34.7 | 35 | 38.2 | 61.8 | 0 | 0 | 219.6 | 1.9 |
| b | door | 2 | 30 | 34.7 | 35.4 | 38.3 | 48.5 | 0 | 0 | 126.9 | 1.9 |
| b | door | 3 | 30 | 34.7 | 35.4 | 35.8 | 42.1 | 0 | 0 | 88.3 | 1.4 |

Sebanyak 8 pose terlewat pada pengamatan callback, 0 interval ≥100 ms. p95 tertinggi 35.4 ms. [Jejak setiap pemutaran](evidence/hosts/msedge-pace.json).

- a gate putaran 2 kehilangan pengamatan frame [217, 225].
- b gate putaran 0 kehilangan pengamatan frame [5, 12, 21, 26, 30].
- b door putaran 0 kehilangan pengamatan frame [261].
