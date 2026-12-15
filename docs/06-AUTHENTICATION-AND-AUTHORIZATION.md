# 06 — Authentication and Authorization

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Pemisahan Role
| Aspek | Administrator HC (`HR_ADMIN`) | Calon Peserta / Magang (`APPLICANT`) |
|---|---|---|
| Halaman Login | `/hc-login` (`LoginPage.jsx`) | `/login` (`ApplicantLoginPage.jsx`) |
| Identitas Login | Username + Kata Sandi | Email (lowercase) + Kata Sandi |
| Storage Token | `localStorage.ppa_token` | `localStorage.ppa_applicant_token` |
| Axios Instance | `api` | `applicantApi` |
| Halaman Utama | `/board` (`BoardPage.jsx`) | `/peserta/dashboard` (`ApplicantDashboardPage.jsx`) |
| Cakupan Data | Seluruh kandidat, aktif, alumni, SPDK | **Hanya data & dokumen miliknya sendiri** |

## 2. Keamanan Password & Token
- **Password Hashing:** Menggunakan `crypto.scryptSync` dengan salt acak (tidak pernah disimpan dalam plaintext dan tidak pernah diekspos di response API melalui `sanitizeApplicant()`).
- **Token Signing:** HMAC-SHA256 menggunakan `PPA_TOKEN_SECRET` (environment variable).
- **Logout:** Endpoint `POST /api/applicant-auth/logout` memasukkan token ke `revokedTokens` sehingga token langsung mengembalikan `HTTP 401` jika digunakan kembali.

## 3. Proteksi Route & Pencegahan IDOR
- **Frontend:** `ProtectedRoute.jsx` melindungi `/board`; `ApplicantDashboardPage.jsx` memeriksa `ppa_applicant_token` dan mengarahkan ke `/login` jika tidak valid.
- **Backend (Anti-IDOR):** Seluruh endpoint `/api/applicant-auth/*` mengambil ID pemilik langsung dari `payload.sub` di dalam token — bukan dari parameter frontend. Upaya mengakses `docId` milik akun lain ditolak dengan `HTTP 403 Forbidden`.

