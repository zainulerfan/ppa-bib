# 15 — Troubleshooting

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `IMPLEMENTED`

---

| Masalah | Penyebab Umum | Solusi & Verifikasi |
|---|---|---|
| Frontend tidak bisa dibuka (`localhost:3000`) | Server Vite belum berjalan atau port 3000 terpakai | Jalankan `cd frontend && npm run dev`; cek `http://localhost:3000/` |
| Backend tidak merespons (`localhost:8000`) | `dev_backend.cjs` mati atau bentrok dengan `php artisan serve` di port 8000 | Hentikan proses di port 8000, jalankan `node scripts/dev_backend.cjs`, pindah Laravel ke port `8001` |
| Data hilang setelah restart backend | Menggunakan versi lama sebelum `applicants_store.json` | Pastikan menjalankan `scripts/dev_backend.cjs` terbaru yang menulis `storage/app/private/applicants_store.json` |
| Upload PDF ditolak (`400 Bad Request`) | File bukan PDF asli (gagal cek magic bytes `%PDF-`) atau ukuran > 5 MB (10 MB untuk SPDK) | Ekspor ulang sebagai PDF valid di bawah batas ukuran |
| Preview PDF gagal / `401` / `403` | Token sesi habis atau mencoba membuka dokumen milik akun lain | Login ulang; pastikan akun adalah pemilik dokumen |
| `npm run build` gagal | Error syntax JSX/CSS atau `node_modules` belum terinstal | Jalankan `cd frontend && npm install && npm run build` |
| `git push` ditolak (non-fast-forward) | Branch remote lebih baru dari lokal | Jalankan `git pull --rebase origin main`, selesaikan konflik, lalu `git push origin main` (jangan `--force`) |

