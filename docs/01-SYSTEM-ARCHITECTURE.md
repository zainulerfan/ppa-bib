# 01 — System Architecture

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Gambaran Umum Arsitektur
Sistem PPA-BIB menggunakan arsitektur **SPA (Single Page Application)** berbasis React + Vite di sisi klien yang berkomunikasi melalui REST API (JSON & `multipart/form-data`) ke server backend Node.js (`scripts/dev_backend.cjs`) pada port `8000`.

```mermaid
flowchart TD
    U[Pengguna: Publik / Peserta / Admin HC] --> FE[Frontend React + Vite :3000]
    FE -->|Public & Auth API| BE[Backend API Node.js dev_backend.cjs :8000]
    BE -->|Atomic JSON Write| JS[storage/app/private/*.json]
    BE -->|Private PDF Files| FS[storage/app/private/applicants & spdk]
    FE --> PUB[Website Publik /register /login]
    FE --> DASH[Dashboard Peserta /peserta/dashboard]
    FE --> HC[Portal HC /hc-login /board]
    LAR[Modul Internal Laravel :8001 - Opsional] --> DB[(database/database.sqlite)]
```

## 2. Alur HTTP Request & Proxy
- Frontend berjalan di `http://localhost:3000` dengan `frontend/vite.config.js` mem-proxy `/api` ke `http://localhost:8000`.
- `frontend/src/api/axios.js` menyediakan 3 instance Axios terpisah:
  - `api`: menyisipkan `Authorization: Bearer <ppa_token>` (Admin HC).
  - `applicantApi`: menyisipkan `Authorization: Bearer <ppa_applicant_token>` (Peserta).
  - `publicApi`: tanpa header token untuk pendaftaran dan login.

## 3. Mekanisme Persistensi & Penyimpanan Privat
- Seluruh mutasi data di `scripts/dev_backend.cjs` ditulis menggunakan `writeJsonStore()` secara **atomik** (menulis ke file `.tmp` lalu `fs.renameSync`) agar tidak rusak saat proses berhenti mendadak.
- Penyimpanan privat berada di `storage/app/private/` (tidak dapat diakses melalui URL publik dan dikecualikan di `.gitignore`).

## 4. Hubungan Modul React, Node.js, FastAPI & Laravel
- **React (`frontend/`) + Node.js (`scripts/dev_backend.cjs`):** Jalur aktif utama (`VERIFIED`).
- **FastAPI (`src/internship/`):** Implementasi backend Python referensi produksi (`IMPLEMENTED`).
- **Laravel (`app/`, `routes/`, `database/database.sqlite`):** Modul internal terpisah (`LEGACY` / Opsional pada port `8001` agar tidak bentrok dengan port `8000`).

