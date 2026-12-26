# T11 · Pengukuran pilot

Semua waktu dalam milidetik. Kolom masuk mengukur trigger sampai draw pertama dikirim. Keluar mengukur pemulihan state dan draw game di CPU. Angka FPS adalah jumlah pose unik dibagi durasi naskah. Angka persentil memakai selang waktu antarpose yang diamati lewat requestAnimationFrame. D berarti muat ulang halaman dan H berarti putar ulang di halaman yang sama. Browser dan cache driver tidak dihapus.

**msedge 159.0.4402.78** · Uji fungsi A → B → A lulus. [Bukti](evidence/msedge.json)

ANGLE (Intel, Intel(R) UHD Graphics (0x0000468B) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Host | Klip | Putar | FPS | p50 | p95 | p99 | Maks | ≥100 | Hilang | Masuk | Keluar | Draw | Segitiga |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a | gate | D | 30.00 | 34.7 | 34.8 | 35 | 41.7 | 0 | 0 | 226.3 | 1.2 | 72 | 16358 |
| a | gate | H1 | 30.00 | 34.7 | 34.9 | 35.1 | 41.8 | 0 | 0 | 83.7 | 0.5 | 72 | 16358 |
| a | gate | H2 | 30.00 | 34.7 | 35 | 35.3 | 41.7 | 0 | 0 | 66.0 | 0.2 | 72 | 16358 |
| a | gate | H3 | 30.00 | 34.7 | 35 | 35.1 | 35.7 | 0 | 0 | 56.5 | 0.8 | 72 | 16358 |
| a | door | D | 30.00 | 34.7 | 35 | 35.2 | 37.6 | 0 | 0 | 104.7 | 1.0 | 42 | 6666 |
| a | door | H1 | 30.00 | 34.7 | 35 | 35.2 | 37.6 | 0 | 0 | 47.1 | 0.4 | 42 | 6666 |
| a | door | H2 | 30.00 | 34.7 | 35 | 35.3 | 41.6 | 0 | 0 | 37.3 | 0.5 | 42 | 6666 |
| a | door | H3 | 30.00 | 34.7 | 35 | 35.2 | 38.1 | 0 | 0 | 51.6 | 0.2 | 42 | 6666 |
| b | gate | D | 30.00 | 34.7 | 34.9 | 35 | 37.6 | 0 | 0 | 89.8 | 0.6 | 72 | 16358 |
| b | gate | H1 | 30.00 | 34.7 | 34.8 | 34.9 | 38.2 | 0 | 0 | 65.1 | 0.4 | 72 | 16358 |
| b | gate | H2 | 30.00 | 34.7 | 34.9 | 35 | 41.7 | 0 | 0 | 52.6 | 0.4 | 72 | 16358 |
| b | gate | H3 | 30.00 | 34.7 | 35 | 35.2 | 41.7 | 0 | 0 | 62.6 | 0.3 | 72 | 16358 |
| b | door | D | 30.00 | 34.7 | 35 | 35.3 | 41.7 | 0 | 0 | 67.5 | 1.1 | 43 | 6678 |
| b | door | H1 | 30.00 | 34.7 | 34.9 | 35.1 | 38.4 | 0 | 0 | 45.2 | 0.4 | 43 | 6678 |
| b | door | H2 | 30.00 | 34.7 | 34.9 | 35 | 41.8 | 0 | 0 | 27.7 | 0.3 | 43 | 6678 |
| b | door | H3 | 29.00 | 34.7 | 41.6 | 69.4 | 124.9 | 1 | 14 | 28.2 | 0.3 | 43 | 6678 |

Pintu B, jumlah pose 129–133 yang tercatat per putaran dari lima pose yang diharapkan — 5, 5, 5, 5. [Data tiap frame](evidence/msedge-pace.json)

**firefox 141.0** · Uji fungsi A → B → A lulus. [Bukti](evidence/firefox.json)

ANGLE (Intel, Intel(R) HD Graphics Direct3D11 vs_5_0 ps_5_0), or similar

| Host | Klip | Putar | FPS | p50 | p95 | p99 | Maks | ≥100 | Hilang | Masuk | Keluar | Draw | Segitiga |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a | gate | D | 30.00 | 34.72 | 34.72 | 34.72 | 39.6 | 0 | 0 | 268.0 | 1.0 | 72 | 16358 |
| a | gate | H1 | 30.00 | 34.72 | 34.72 | 34.72 | 37.24 | 0 | 0 | 166.0 | 0.0 | 72 | 16358 |
| a | gate | H2 | 30.00 | 34.72 | 34.72 | 34.72 | 37.98 | 0 | 0 | 157.0 | 0.0 | 72 | 16358 |
| a | gate | H3 | 30.00 | 34.72 | 34.72 | 34.72 | 41.66 | 0 | 0 | 160.0 | 2.0 | 72 | 16358 |
| a | door | D | 30.00 | 34.72 | 34.72 | 34.72 | 35.48 | 0 | 0 | 206.0 | 1.0 | 42 | 6666 |
| a | door | H1 | 30.00 | 34.72 | 34.72 | 34.72 | 37.1 | 0 | 0 | 154.0 | 1.0 | 42 | 6666 |
| a | door | H2 | 30.00 | 34.72 | 34.72 | 34.72 | 37.8 | 0 | 0 | 153.0 | 0.0 | 42 | 6666 |
| a | door | H3 | 30.00 | 34.72 | 34.72 | 34.72 | 34.72 | 0 | 0 | 144.0 | 1.0 | 42 | 6666 |
| b | gate | D | 30.00 | 34.72 | 34.72 | 34.72 | 37.84 | 0 | 0 | 204.0 | 1.0 | 72 | 16358 |
| b | gate | H1 | 30.00 | 34.72 | 34.72 | 34.72 | 37.44 | 0 | 0 | 181.0 | 0.0 | 72 | 16358 |
| b | gate | H2 | 30.00 | 34.72 | 34.72 | 34.72 | 36.2 | 0 | 0 | 163.0 | 0.0 | 72 | 16358 |
| b | gate | H3 | 30.00 | 34.72 | 34.72 | 34.72 | 37.96 | 0 | 0 | 161.0 | 1.0 | 72 | 16358 |
| b | door | D | 30.00 | 34.72 | 34.72 | 34.72 | 36.12 | 0 | 0 | 358.0 | 1.0 | 43 | 6678 |
| b | door | H1 | 30.00 | 34.72 | 34.72 | 34.72 | 35.82 | 0 | 0 | 156.0 | 0.0 | 43 | 6678 |
| b | door | H2 | 30.00 | 34.72 | 34.72 | 34.72 | 34.72 | 0 | 0 | 144.0 | 1.0 | 43 | 6678 |
| b | door | H3 | 30.00 | 34.72 | 34.72 | 34.72 | 41.66 | 0 | 0 | 155.0 | 0.0 | 43 | 6678 |

Pintu B, jumlah pose 129–133 yang tercatat per putaran dari lima pose yang diharapkan — 5, 5, 5, 5. [Data tiap frame](evidence/firefox-pace.json)

**chrome 159.0.8154.113** · Uji fungsi A → B → A lulus. [Bukti](evidence/chrome.json)

## Kompositor Edge

Satu pemutaran hangat per kombinasi. Pengukuran memakai akhir event SwapEndToPresentationCompositorFrame yang unik. Jendela meliputi aktivasi ulang film sampai game tampil. Jumlah presentasi dapat berbeda dari jumlah pose. Ulangan Pintu terpisah dilakukan setelah benchmark Firefox selesai.

| Run | Host | Film | Jumlah | p50 | p95 | p99 | Maks | ≥100 |
|---|---|---|---|---|---|---|---|---|
| [presentation](evidence/presentation.json) | b | door | 420 | 34.69 | 34.93 | 35.02 | 48.58 | 0 |
| [presentation](evidence/presentation.json) | b | gate | 390 | 34.69 | 34.99 | 35.09 | 41.68 | 0 |
| [presentation](evidence/presentation.json) | a | door | 404 | 34.70 | 41.59 | 76.37 | 104.22 | 2 |
| [presentation](evidence/presentation.json) | a | gate | 390 | 34.69 | 34.86 | 34.98 | 35.08 | 0 |
| [isolated](evidence/isolated.json) | b | door | 420 | 34.69 | 34.93 | 41.69 | 48.61 | 0 |
| [isolated](evidence/isolated.json) | a | door | 420 | 34.69 | 34.98 | 35.12 | 48.86 | 0 |

Pada [penelusuran khusus](evidence/trace.json) di sekitar detik 4,3 tercatat 63 presentasi setelah penanda awal. Jeda terbesar 41.93 ms. Long task yang teramati sebanyak 0.
