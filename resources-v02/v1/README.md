# Verifikasi lokal v1.0.0

[Panduan instalasi dan penggunaan](../../Release-v1.0.0/README.md) · [Skill](redscale-cutscene/SKILL.md) · [Manual runtime](runtime/README.md)

Paket dipisahkan dari RC1. Versi modul dan manifest kini 1.0.0. Panduan skill memperjelas cara memulai adegan baru dan perintah Python terisolasi. Pemeriksa gerak mempertahankan batas berdasarkan host. Instalasi Zafu cocok byte demi byte dengan isi ZIP dan ditemukan oleh Codex CLI 0.144.4 melalui skills/list pada scope repo.

## Uji fungsi tanpa perubahan pada game Zafu

- [msedge 159.0.4402.78](runtime/evidence/msedge.json) lulus pada dua fixture A → B → A dengan 45 pemeriksaan skip.
- [chrome 159.0.8154.113](runtime/evidence/chrome.json) lulus pada dua fixture A → B → A dengan 45 pemeriksaan skip.
- [firefox 141.0](runtime/evidence/firefox.json) lulus pada dua fixture A → B → A dengan 45 pemeriksaan skip.
- [Tujuh jalur hybrid](evidence/hybrid.json) lulus di Edge.
- [Sembilan pemeriksaan regresi](evidence/post.json) lulus. Validator skill dan node verify.mjs berhasil pada hasil ekstraksi sementara.
- Rekaman dan audio tidak diubah. Hash reel sesuai [hasil decode RC1](../m4/evidence/decode.json).

Jalankan node build.mjs dari folder ini di checkout lengkap. Gunakan node hybrid-test.mjs, lalu node verify.mjs dan node browser.mjs msedge dari runtime. Ulangi dengan chrome dan firefox. Dari folder v1, python package.py menghasilkan ulang ZIP dan checksum. Uji browser memakai alat pengembangan dari resources-v02. Pilot kinerja serta perbandingan antaragent tetap merujuk [laporan RC1](../m4/README.md).
