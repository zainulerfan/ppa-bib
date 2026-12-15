# PPA-BIB Internship Recruitment & Management System

**Perusahaan:** PT Putra Perkasa Abadi — Site Borneo Indobara (BIB), Kalimantan Selatan  
**Deskripsi:** Sistem digital untuk pendaftaran calon peserta magang, pengelolaan seleksi oleh tim Human Capital (HC), pemantauan & pratinjau dokumen persyaratan, pengaturan MCU & Follow Up kondisional, pengelolaan dokumen SPDK resmi, penerimaan peserta magang aktif, hingga arsip alumni.

---

## Fitur Website Publik
- **Landing Page Resmi (`/`):** Informasi program magang, profil perusahaan, Nilai Inti (Core Values), alur seleksi Tahap A–F, persyaratan, cerita peserta, dan peta lokasi Site BIB.
- **Registrasi Calon Peserta (`/register`):** Pendaftaran akun peserta berbasis email aktif, validasi otomatis formulir, dan pembuatan akun terenkripsi.
- **Login Peserta (`/login`):** Autentikasi khusus peserta (`APPLICANT`) berbasis email & kata sandi.
- **Dashboard Peserta (`/peserta/dashboard`):**
  - Pemantauan progres tahapan seleksi (Tahap A–F), status penerimaan, dan status selesai magang.
  - Unggah, pratinjau PDF (Center Modal), unduh, dan ganti berkas dokumen persyaratan (KTP, CV, KK, SPDK, Surat Pengantar Kampus) lengkap dengan riwayat penggantian.
  - Unduh dokumen resmi **SPDK** dari Admin HC.
  - Unggah dokumen hasil **Follow Up MCU** secara kondisional jika diminta oleh Admin HC.
- **Cek Status (`/cek-status`):** Terintegrasi dengan sesi login peserta (mengarahkan ke `/peserta/dashboard` jika sudah login atau `/login` jika belum).

## Fitur Portal HC (`/hc-login` & `/board`)
- **Login Administrator HC (`/hc-login`):** Autentikasi terpisah khusus `HR_ADMIN`.
- **Pipeline Seleksi Tahap A sampai F:** Screening, Briefing K3, Medical Check Up (MCU), Registrasi & SPDK, Mine Permit, dan Kedatangan Onsite BIB.
- **Center Modal Modular:** Pengelolaan biodata kandidat, perpindahan tahap, dokumen persyaratan (preview PDF, unduh, ganti file dengan arsip, hapus dengan audit), pengaturan hasil MCU pertama & Follow Up MCU kondisional, serta riwayat audit.
- **Manajemen Dokumen SPDK:** Unggah, perbarui, pratinjau, dan hapus dokumen SPDK resmi (maks. 10 MB, PDF).
- **Manajemen Peserta Magang Aktif:** Kartu ringkasan, pencarian (nama/email/no. registrasi/NIK), filter departemen/site/status, pengurutan, detail penempatan, dan penyelesaian masa magang.
- **Arsip Alumni (Peserta Magang Selesai):** Kartu ringkasan, pencarian, filter tahun/departemen/site/hasil, pengurutan, detail arsip permanen, dan **Export CSV Alumni (UTF-8)**.
- **Global Toast Notification:** Umpan balik seragam (Success, Error, Warning, Info) di seluruh halaman.

---

## Teknologi yang Digunakan
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Lucide React.
- **Backend API Utama (Lokal):** Node.js standalone HTTP server (`scripts/dev_backend.cjs`) dengan penyimpanan persisten atomik & penyimpanan dokumen privat.
- **Backend Produksi / Referensi:** Python FastAPI (`src/internship/`) dengan SQLAlchemy & Alembic (`migrations/`).
- **Modul Internal Laravel:** PHP Laravel (`app/`, `routes/`, `resources/`, `database/`) dengan SQLite (`database/database.sqlite`).

---

## Struktur Project
```text
ppa-bib/
├── frontend/          # Aplikasi utama React + Vite (Website Publik, Dashboard Peserta, Portal HC)
├── scripts/           # Backend API lokal Node.js (dev_backend.cjs)
├── src/internship/    # Backend FastAPI (models, schemas, service, router)
├── app/, routes/,     # Modul internal Laravel
│   resources/, config/
├── database/          # Migrasi database & skema
├── storage/           # Penyimpanan privat lokal (dikecualikan dari Git)
└── docs/changelog/    # Catatan pembaruan & riwayat rilis project
```

---

## Instalasi
1. **Clone repository:**
   ```bash
   git clone https://github.com/zainulerfan/ppa-bib.git
   cd ppa-bib
   ```
2. **Instalasi Frontend:**
   ```bash
   cd frontend
   npm install
   ```
3. **Konfigurasi Environment:**
   Salin `.env.example` menjadi `.env` dan sesuaikan variabel lingkungan sesuai server Anda. Jangan pernah mengunggah `.env` ke Git.

---

## Menjalankan Project
Jalankan Backend API dan Frontend di dua terminal terpisah:

1. **Backend API (Port `8000`):**
   ```bash
   node scripts/dev_backend.cjs
   ```
2. **Frontend Vite (Port `3000`):**
   ```bash
   cd frontend
   npm run dev
   ```
3. **Modul Laravel Internal (Opsional, Port `8001`):**
   ```bash
   php artisan serve --host=127.0.0.1 --port=8001
   ```
   > **Catatan Konflik Port:** Jangan menjalankan `php artisan serve` pada port `8000` secara bersamaan dengan `scripts/dev_backend.cjs`, karena proxy API frontend mengarah ke port `8000`.

---

## Keamanan
- **Pemisahan Autentikasi:** Token dan role dipisahkan antara `HR_ADMIN` (`ppa_token`) dan `APPLICANT` (`ppa_applicant_token`).
- **Pembatasan Akses Dokumen:** Seluruh endpoint pratinjau dan unduh dokumen memverifikasi token dan kepemilikan akun (mencegah IDOR).
- **Penyimpanan Privat:** Seluruh dokumen unggahan peserta, SPDK, dan store operasional disimpan di `storage/app/private/` yang dikecualikan dari akses publik dan Git.
- **Validasi Berkas:** Validasi ekstensi `.pdf`, MIME type `application/pdf`, magic bytes `%PDF-`, serta batas ukuran file (5 MB dokumen persyaratan, 10 MB SPDK).

---

## Backup dan Persistensi
- **Source Code:** Disimpan di GitHub (`https://github.com/zainulerfan/ppa-bib`).
- **Data Operasional (Tidak masuk Git):** Disimpan di server lokal pada `storage/app/private/` (`applicants_store.json`, `registered_applicants.json`, `internship_lifecycle_store.json`, `mcu_followup_store.json`, `spdk/`, `applicants/`) dan `database/database.sqlite`.
- **Prosedur Backup:** Lakukan pencadangan berkala folder `storage/app/private/` dan `database/database.sqlite` ke penyimpanan terenkripsi sebelum pembaruan atau migrasi.

---

## Changelog
Lihat riwayat pembaruan lengkap di folder [`docs/changelog/`](docs/changelog/).
