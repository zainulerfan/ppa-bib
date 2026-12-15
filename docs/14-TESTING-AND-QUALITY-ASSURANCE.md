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

## 2. Pengujian yang Belum Dilakukan (`UNVERIFIED` / `PLANNED`)
- Automated unit test / E2E Playwright/Cypress suite di CI pipeline.
- Load testing dan penetration testing pada server produksi HTTPS.
- Pengujian lintas-browser manual penuh (Safari iOS, Firefox, Edge mobile).
