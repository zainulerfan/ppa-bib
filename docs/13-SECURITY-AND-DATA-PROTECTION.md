# 13 — Security and Data Protection

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Prinsip Perlindungan Data
- Seluruh data pribadi peserta (NIK, email, nomor WhatsApp, dan dokumen PDF KTP/CV/KK/SPDK/Surat Pengantar/Follow Up MCU) disimpan secara privat di `storage/app/private/` dan tidak pernah diunggah ke GitHub.
- Tidak ada kredensial, password hash, atau token yang ditampilkan pada response API maupun dokumentasi.

## 2. Checklist Keamanan Aktual
| Area | Implementasi | Status |
|---|---|---|
| Password Hashing | `crypto.scryptSync` dengan salt acak | `VERIFIED` |
| Pemisahan Role & Token | `HR_ADMIN` (`ppa_token`) vs `APPLICANT` (`ppa_applicant_token`) | `VERIFIED` |
| Anti-IDOR | Identitas peserta selalu diambil dari `payload.sub` token; akses lintas akun → `403` | `VERIFIED` |
| Logout Revocation | Token masuk `revokedTokens`; akses ulang → `401` | `VERIFIED` |
| Validasi Upload PDF | Ekstensi `.pdf`, MIME `application/pdf`, magic bytes `%PDF-`, batas 5 MB / 10 MB | `VERIFIED` |
| Private Storage | File tidak memiliki URL publik; akses wajib melalui endpoint `/view` & `/download` terautentikasi | `VERIFIED` |
| Git Secret Protection | `.gitignore` mengecualikan `.env.*`, `storage/app/private/*`, `*.sqlite`, `*.key` | `VERIFIED` |
| HTTPS / TLS Produksi | Diatur pada lapisan Nginx/reverse proxy saat deployment | `PLANNED` |

