### PROJECT PPA-BIB UPDATE

**Tanggal:** 2026-12-15

**Branch:** `main`

**Judul Commit:** `feat(ppa-bib): implement applicant portal, modular HC lifecycle, PDF preview, global toast & atomic persistence`

**Ringkasan Perubahan:**
- Implementasi Website Publik & Landing Page bertema korporat resmi `ppa.co.id` (`#E4000C`, `#282829`, `#FFFFFF`, `#F1F1F1`).
- Migrasi autentikasi calon peserta berbasis Email (`APPLICANT`, `ppa_applicant_token`) terpisah dari Portal HC (`HR_ADMIN`, `ppa_token`).
- Implementasi manajemen dokumen SPDK resmi (Admin HC upload/update/delete, Peserta unduh).
- Implementasi pratinjau PDF (Center Modal), unduh, ganti berkas dengan arsip versi lama, dan accordion riwayat penggantian pada Portal HC & Dashboard Peserta.
- Implementasi Follow Up MCU kondisional berdasarkan hasil MCU pertama dari Admin HC.
- Implementasi Center Modal Modular, Grouped Modular Form, serta animasi loading resmi PPA (`PPALoader.jsx` + `ppa-logo-animation.gif`).
- Implementasi siklus hidup peserta magang: Tahap Akhir (Tahap F) → Konfirmasi Penerimaan → Peserta Magang Aktif → Penyelesaian Magang → Arsip Alumni (lengkap dengan kartu ringkasan, pencarian, filter, pengurutan, dan Export CSV UTF-8).
- Implementasi penyimpanan permanen atomik (`applicants_store.json`) pada `scripts/dev_backend.cjs` agar seluruh perubahan tahap, MCU, dokumen, dan riwayat tetap persisten setelah restart.
- Implementasi Global Toast Notification (`ToastProvider` + `useToast()`), validasi formulir otomatis, serta peningkatan kontras tipografi seluruh tabel Portal HC.

**Detail Teknis:**
- **Backend:** `scripts/dev_backend.cjs` (penulisan atomik JSON store, endpoint privat PDF preview/download, arsip penggantian, proteksi 401/403), `src/internship/` (FastAPI schema & model updates), migrasi SQLite non-destruktif (`2026_12_15_000001_add_auth_fields_to_internship_applications_table.php`).
- **Frontend:** `frontend/src/context/ToastContext.jsx`, `frontend/src/components/modular/*`, `frontend/src/components/PPALoader.jsx`, `AcceptInternModal.jsx`, `CompleteInternModal.jsx`, `InternDetailModal.jsx`, `SpdkManagementPanel.jsx`, `BoardPage.jsx`, `ApplicantDashboardPage.jsx`, `LandingPage.jsx`, `RegisterPage.jsx`, `ApplicantLoginPage.jsx`, `LoginPage.jsx`.
- **UI/UX:** Standarisasi tabel kontras tinggi (`.hc-table-*` di `index.css`), Toast top-center 4 varian warna, dan header 2 baris dengan kartu statistik.
- **Keamanan:** `.gitignore` diperketat untuk mengecualikan `.env.*`, `storage/app/private/*`, `database/database.sqlite`, `frontend/dist/`, `node_modules/`, dan file sensitif lainnya.

**Pengujian:**
- `node --check scripts/dev_backend.cjs`: **LULUS** (exit code 0).
- `cd frontend; npm run build`: **LULUS** (exit code 0).
- Uji persistensi E2E lintas 2x restart backend: **LULUS**.
- Uji keamanan dokumen peserta (`401` tanpa login, `403` lintas akun, `200` `application/pdf` pemilik sah): **LULUS**.

**Dampak terhadap Project:**
Seluruh alur rekrutmen magang dari pendaftaran publik hingga arsip alumni kini berjalan end-to-end dengan persistensi penuh, pratinjau dokumen aman, dan umpan balik notifikasi yang jelas.

**Catatan:**
- Data operasional (`storage/app/private/` dan `database/database.sqlite`) sengaja tidak diunggah ke GitHub demi keamanan data pribadi peserta.

