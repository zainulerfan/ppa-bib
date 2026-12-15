# 14 — Testing and Quality Assurance

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED` (untuk pengujian tercantum) / `UNVERIFIED` (untuk pengujian lanjutan)

---

## 1. Pengujian yang Sudah Dilakukan & Terverifikasi (`VERIFIED`)
| Pengujian | Metode | Hasil |
|---|---|---|
| Syntax check backend | `node --check scripts/dev_backend.cjs` | **LULUS** (exit code 0) |
| Frontend production build | `cd frontend && npm run build` | **LULUS** (exit code 0) |
| Autentikasi & Logout | Uji API `/api/auth/login`, `/api/applicant-auth/login`, `/logout` (`401` pasca-logout) | **LULUS** |
| Keamanan Dokumen & IDOR | Uji `/api/applicant-auth/documents/:id/view` tanpa token (`401`) & lintas akun (`403`) | **LULUS** |
| Upload, Preview, Download & Arsip | Uji upload PDF, preview (`200`, `application/pdf`), download (`200`), ganti berkas (`replacement_history`) | **LULUS** |
| Persistensi Lintas Restart | Uji registrasi → Tahap A→B→C + MCU → Restart #1 → Accept → Active → Complete → Alumni → Restart #2 | **LULUS** |
| Migrasi SQLite | `php artisan migrate:status` (9/9 migrasi `Ran`) | **LULUS** |

## 2. Panduan Automated Testing (`PLANNED`)
- **Backend API Smoke & Security Test:** Skrip otomatis (Node.js/PowerShell) untuk memverifikasi `GET /` (`200`), proteksi `401` tanpa token, anti-IDOR `403`, validasi PDF `%PDF-`, serta persistensi lintas restart.
- **Frontend E2E Test (Playwright/Cypress):** Direncanakan untuk menguji alur Registrasi → Login Peserta → Upload/Preview PDF → Login Admin HC → Transisi Tahap A–F → Magang Aktif → Arsip Alumni.

## 3. Checklist Regression Testing (Wajib Sebelum Rilis)
1. `node --check scripts/dev_backend.cjs` lulus (exit code `0`).
2. `cd frontend && npm run build` lulus (exit code `0`).
3. Login Admin HC (`/hc-login`) & Login Peserta (`/login`) tetap terpisah dan berfungsi.
4. Perubahan tahap A–F, MCU, dan dokumen tetap tersimpan setelah refresh browser & restart backend.
5. Preview PDF, download, dan arsip penggantian berfungsi tanpa kebocoran akses lintas akun.
6. Export CSV (Kandidat & Alumni) terbaca rapi di Excel (UTF-8 BOM) tanpa field sensitif.

## 4. Pengujian yang Belum Dilakukan (`UNVERIFIED` / `PLANNED`)
- Automated unit test / E2E Playwright/Cypress suite di CI pipeline.
- Load testing dan penetration testing pada server produksi HTTPS.
- Pengujian lintas-browser manual penuh (Safari iOS, Firefox, Edge mobile).

