# 10 — Installation and Development Guide

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Persyaratan Sistem
- **Node.js:** v18+ (terverifikasi pada v24.15.0) & **npm**
- **Git:** Versi terbaru
- **Opsional (Modul Laravel Internal):** PHP 8.3 (misal via Laragon), Composer, dan ekstensi SQLite

## 2. Langkah Instalasi
```bash
git clone https://github.com/zainulerfan/ppa-bib.git
cd ppa-bib

# Instalasi dependensi Frontend
cd frontend
npm install
cd ..
```

## 3. Konfigurasi Environment
Salin `.env.example` menjadi `.env` dan isi variabel yang diperlukan (jangan pernah mengunggah `.env` ke Git). Untuk backend Node.js lokal, secret token dapat diatur melalui environment variable `PPA_TOKEN_SECRET`.

## 4. Menjalankan Server Lokal
Jalankan pada dua terminal terpisah:

| Layanan | Perintah | Port | URL |
|---|---|---|---|
| Backend API Utama | `node scripts/dev_backend.cjs` | `8000` | `http://localhost:8000` |
| Frontend React + Vite | `cd frontend && npm run dev` | `3000` | `http://localhost:3000` |
| Modul Laravel Internal *(Opsional)* | `php artisan serve --host=127.0.0.1 --port=8001` | `8001` | `http://127.0.0.1:8001` |

> **Hindari Konflik Port:** Jangan menjalankan `php artisan serve` pada port `8000` bersamaan dengan `scripts/dev_backend.cjs`.

## 5. Verifikasi & Menghentikan Server
- Cek health backend: `curl http://localhost:8000/` (harus mengembalikan HTTP `200`).
- Cek frontend: buka `http://localhost:3000/` di browser.
- Menghentikan server: tekan `Ctrl + C` pada masing-masing terminal.

