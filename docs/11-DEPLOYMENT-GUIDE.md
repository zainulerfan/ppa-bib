# 11 — Deployment Guide (Persiapan Produksi)

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `PLANNED` *(Panduan persiapan — deployment server produksi belum dilakukan)*

---

## 1. Persiapan Server & Environment
- Gunakan server Linux (Ubuntu 22.04+ LTS) dengan Node.js LTS, Nginx, dan sertifikat TLS/HTTPS (Let's Encrypt).
- Atur environment variable produksi (`PPA_TOKEN_SECRET` acak minimal 32 byte, kredensial admin produksi, dan CORS origin yang dibatasi ke domain resmi).

## 2. Build Frontend & Konfigurasi Reverse Proxy
Project telah menyediakan template kontainerisasi dan konfigurasi Nginx (`Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yml` — status `IMPLEMENTED`, belum diuji di server produksi/`UNVERIFIED`).
1. Build aset statis frontend:
   ```bash
   cd frontend
   npm ci
   npm run build
   ```
2. Sajikan hasil `frontend/dist/` melalui Nginx (acuannya `frontend/nginx.conf`) dengan fallback `try_files $uri /index.html;` dan proxy `/api/` ke backend lokal (`http://127.0.0.1:8000`).
3. Pastikan direktori `storage/app/private/` **tidak** berada di dalam root publik Nginx dan hanya dapat dibaca/tulis oleh user proses backend (`chmod 700`).

## 3. Process Manager, Health Check & Rollback
- Jalankan backend menggunakan `pm2` atau `systemd` dengan auto-restart dan rotasi log.
- Pantau endpoint `GET /` sebagai health check.
- **Rollback:** Simpan rilis sebelumnya atau tag Git stabil; sebelum update, lakukan backup `storage/app/private/` dan database terlebih dahulu.

