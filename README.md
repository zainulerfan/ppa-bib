# PPA-BIB Internship Recruitment & Management System

**Perusahaan:** PT Putra Perkasa Abadi — Site Borneo Indobara (BIB), Kalimantan Selatan  
**Repository:** https://github.com/zainulerfan/ppa-bib (`main`)  
**Pembaruan Terakhir:** 2026-12-15  
**Status Pengembangan:** `IMPLEMENTED` (Operasional Lokal & Siap Persiapan Deployment)

---

## Deskripsi Sistem
**PPA-BIB Internship Recruitment & Management System** adalah sistem digital untuk pendaftaran calon peserta magang, pengelolaan pipeline seleksi 6 tahap oleh tim Human Capital (HC), pemantauan & pratinjau dokumen persyaratan, pengaturan Medical Check Up (MCU) & Follow Up kondisional, pengelolaan dokumen resmi SPDK, penerimaan peserta magang aktif, hingga arsip alumni permanen.

## Tujuan Pengembangan & Ruang Lingkup
- **Tujuan:** Menggantikan proses manual pendaftaran dan seleksi magang dengan alur terstruktur, transparan, dan teraudit dari pendaftaran hingga kelulusan magang.
- **Ruang Lingkup:** Website Publik, Dashboard Calon Peserta Magang (`APPLICANT`), dan Portal Administrator HC (`HR_ADMIN`).

## Fitur Utama
- **Website Publik:** Landing page korporat resmi `ppa.co.id`, registrasi berbasis email, login peserta, dan pengalihan cek status.
- **Dashboard Peserta:** Pemantauan progres Tahap A–F, unggah/pratinjau PDF/unduh/ganti berkas (KTP, CV, KK, SPDK, Surat Pengantar), unduh SPDK resmi, dan unggah Follow Up MCU kondisional.
- **Portal HC:** Pipeline seleksi Tahap A–F, Center Modal Modular, manajemen dokumen peserta & SPDK, pengaturan MCU & Follow Up, penerimaan ke Peserta Magang Aktif, penyelesaian ke Arsip Alumni, Export CSV (UTF-8), serta Global Toast Notification.

## Teknologi yang Digunakan
| Lapisan | Teknologi Aktual | Status |
|---|---|---|
| Frontend Utama | React 18, Vite 5, Tailwind CSS, React Router, Axios, Lucide React | `VERIFIED` |
| Backend API Utama (Lokal) | Node.js standalone HTTP server (`scripts/dev_backend.cjs`) | `VERIFIED` |
| Backend Referensi Produksi | Python FastAPI (`src/internship/`), SQLAlchemy, Alembic | `IMPLEMENTED` |
| Modul Internal | PHP Laravel (`app/`, `routes/`, `database/database.sqlite`) | `LEGACY` / Internal |

## Arsitektur Singkat
Frontend React + Vite (`http://localhost:3000`) berkomunikasi dengan Backend API Node.js (`http://localhost:8000`) menggunakan Bearer Token terpisah (`ppa_token` untuk `HR_ADMIN`, `ppa_applicant_token` untuk `APPLICANT`). Data operasional dan dokumen PDF disimpan secara permanen di `storage/app/private/`.

## Struktur Folder
```text
ppa-bib/
├── frontend/          # Aplikasi utama React + Vite
├── scripts/           # Backend API lokal Node.js (dev_backend.cjs)
├── src/internship/    # Backend FastAPI referensi produksi
├── app/, routes/,     # Modul internal Laravel
│   resources/, config/
├── database/          # Migrasi SQLite & skema
├── storage/           # Penyimpanan privat lokal (dikecualikan dari Git)
└── docs/              # Dokumentasi teknis & operasional lengkap
```

## Persyaratan Instalasi & Menjalankan Lokal
- **Prasyarat:** Node.js v18+ (terverifikasi v24.15.0), npm, Git. *(Opsional untuk modul Laravel: PHP 8.3 & Composer)*.
- **Konfigurasi Environment:** Salin `.env.example` menjadi `.env` dan sesuaikan variabel lingkungan.
- **Menjalankan Backend API (Port `8000`):**
  ```bash
  node scripts/dev_backend.cjs
  ```
- **Menjalankan Frontend Vite (Port `3000`):**
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
- **Alamat Akses Lokal:**
  - Website Publik & Login Peserta: `http://localhost:3000` (`/login`, `/register`, `/peserta/dashboard`)
  - Portal HC: `http://localhost:3000/hc-login` → `/board`
  - Backend API: `http://localhost:8000`

## Panduan Autentikasi, Keamanan & Backup
- **Autentikasi:** Role `HR_ADMIN` dan `APPLICANT` dipisahkan secara ketat pada endpoint, token, dan proteksi IDOR. Jangan menuliskan kredensial asli di repository.
- **Backup:** Cadangkan secara berkala `storage/app/private/` dan `database/database.sqlite`. GitHub hanya menyimpan source code, bukan data operasional.

---

## Daftar Isi Dokumentasi (`docs/`)

| No | Dokumen | Deskripsi |
|---|---|---|
| 00 | [00-PROJECT-OVERVIEW.md](docs/00-PROJECT-OVERVIEW.md) | Latar belakang, tujuan, ruang lingkup, dan status implementasi |
| 01 | [01-SYSTEM-ARCHITECTURE.md](docs/01-SYSTEM-ARCHITECTURE.md) | Arsitektur sistem, alur request, dan diagram Mermaid |
| 02 | [02-FEATURES-AND-MODULES.md](docs/02-FEATURES-AND-MODULES.md) | Daftar fitur Website Publik, Dashboard Peserta, dan Portal HC |
| 03 | [03-FRONTEND-DOCUMENTATION.md](docs/03-FRONTEND-DOCUMENTATION.md) | Struktur React/Vite, routing, state, dan tabel komponen |
| 04 | [04-BACKEND-API-DOCUMENTATION.md](docs/04-BACKEND-API-DOCUMENTATION.md) | Referensi lengkap seluruh endpoint API aktual |
| 05 | [05-DATABASE-AND-STORAGE.md](docs/05-DATABASE-AND-STORAGE.md) | Struktur SQLite, atomic JSON store, dan penyimpanan PDF privat |
| 06 | [06-AUTHENTICATION-AND-AUTHORIZATION.md](docs/06-AUTHENTICATION-AND-AUTHORIZATION.md) | Role `HR_ADMIN` vs `APPLICANT`, token, dan proteksi IDOR |
| 07 | [07-BUSINESS-PROCESS-AND-WORKFLOW.md](docs/07-BUSINESS-PROCESS-AND-WORKFLOW.md) | Alur Tahap A–F, Follow Up MCU kondisional, dan siklus alumni |
| 08 | [08-DOCUMENT-MANAGEMENT.md](docs/08-DOCUMENT-MANAGEMENT.md) | Pengelolaan KTP, CV, KK, SPDK, Surat Pengantar & Follow Up MCU |
| 09 | [09-UI-UX-DESIGN-SYSTEM.md](docs/09-UI-UX-DESIGN-SYSTEM.md) | Identitas warna PPA, tipografi, tabel, modal modular, dan Toast |
| 10 | [10-INSTALLATION-AND-DEVELOPMENT.md](docs/10-INSTALLATION-AND-DEVELOPMENT.md) | Panduan instalasi lokal, port, dan operasional server |
| 11 | [11-DEPLOYMENT-GUIDE.md](docs/11-DEPLOYMENT-GUIDE.md) | Panduan persiapan deployment produksi & reverse proxy |
| 12 | [12-BACKUP-AND-RESTORE.md](docs/12-BACKUP-AND-RESTORE.md) | Prosedur backup, verifikasi, dan pemulihan data |
| 13 | [13-SECURITY-AND-DATA-PROTECTION.md](docs/13-SECURITY-AND-DATA-PROTECTION.md) | Checklist keamanan dan perlindungan data pribadi |
| 14 | [14-TESTING-AND-QUALITY-ASSURANCE.md](docs/14-TESTING-AND-QUALITY-ASSURANCE.md) | Hasil pengujian aktual & daftar pengujian lanjutan |
| 15 | [15-TROUBLESHOOTING.md](docs/15-TROUBLESHOOTING.md) | Solusi permasalahan umum frontend, backend, port, dan Git |
| 16 | [16-MAINTENANCE-AND-DEVELOPMENT-GUIDE.md](docs/16-MAINTENANCE-AND-DEVELOPMENT-GUIDE.md) | Panduan menambah fitur, komponen, endpoint, dan migrasi |
| 17 | [17-GIT-AND-GITHUB-WORKFLOW.md](docs/17-GIT-AND-GITHUB-WORKFLOW.md) | Standar Conventional Commits, branch, dan proteksi secret |
| — | [docs/diagrams/00-DIAGRAM-INDEX.md](docs/diagrams/00-DIAGRAM-INDEX.md) | Indeks 8 diagram teknis Mermaid (ERD, Arsitektur, DFD, Use Case, Activity, Sequence, Deployment, Flowchart) |
| — | [docs/changelog/README.md](docs/changelog/README.md) | Indeks riwayat pembaruan project |
| — | [docs/DOCUMENTATION-STATUS.md](docs/DOCUMENTATION-STATUS.md) | Audit kelengkapan & status dokumentasi |
