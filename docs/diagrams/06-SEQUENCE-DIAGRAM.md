# 06 — Sequence Diagram

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `scripts/dev_backend.cjs`, `frontend/src/api/axios.js`, `ApplicantDashboardPage.jsx`, `BoardPage.jsx`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Menunjukkan urutan komunikasi request/response, validasi, dan penyimpanan permanen antara Frontend, Backend Node.js, dan Private Storage.

## 1. Applicant Registration, Login & Document Preview/Replace
```mermaid
sequenceDiagram
    actor Peserta
    participant FE as Frontend (React)
    participant BE as Backend (dev_backend.cjs)
    participant ST as Private Storage

    Peserta->>FE: Submit Registrasi (Email + Password)
    FE->>BE: POST /api/applicants
    BE->>ST: Atomic Write applicants_store.json
    BE-->>FE: 201 Created (Sanitized Applicant)
    FE-->>Peserta: Toast SUCCESS

    Peserta->>FE: Login Email & Password
    FE->>BE: POST /api/applicant-auth/login
    BE-->>FE: 200 OK (ppa_applicant_token, role: APPLICANT)

    Peserta->>FE: Upload / Ganti PDF (KTP/CV/KK/SPDK/Surat Pengantar)
    FE->>BE: POST /api/applicant-auth/documents (Bearer Token)
    BE->>BE: Validasi %PDF- & <= 5 MB + Arsip File Lama
    BE->>ST: Simpan PDF & Atomic Write applicants_store.json
    BE-->>FE: 200/201 OK + replacement_history

    Peserta->>FE: Klik Lihat Berkas
    FE->>BE: GET /api/applicant-auth/documents/:docId/view (Bearer Token)
    BE->>BE: Verifikasi payload.sub === pemilik dokumen (Anti-IDOR)
    BE-->>FE: 200 OK (application/pdf inline)
    FE-->>Peserta: Tampilkan DocumentPreviewModal
```

## 2. Admin HC: MCU Follow Up, SPDK, Penerimaan & Arsip Alumni
```mermaid
sequenceDiagram
    actor AdminHC as Admin HC
    participant FE as Portal HC (BoardPage)
    participant BE as Backend (dev_backend.cjs)
    participant ST as Private Storage

    AdminHC->>FE: Set MCU = NEEDS_FOLLOWUP + Instruksi
    FE->>BE: PUT /api/admin/applicants/:id/mcu-followup (ppa_token)
    BE->>ST: Atomic Write mcu_followup_store.json
    BE-->>FE: 200 OK → Toast SUCCESS

    AdminHC->>FE: Upload / Update SPDK Resmi
    FE->>BE: POST /api/admin/documents/spdk (<= 10 MB PDF)
    BE->>ST: Simpan SPDK PDF & metadata.json
    BE-->>FE: 201 Created

    AdminHC->>FE: Klik Tahap Akhir → Konfirmasi Penerimaan
    FE->>BE: POST /api/admin/applicants/:id/accept
    BE->>ST: Atomic Write internship_lifecycle_store.json (ACTIVE_INTERN)
    BE-->>FE: 200 OK → Pindah ke Peserta Magang Aktif

    AdminHC->>FE: Klik Selesaikan Magang → Konfirmasi
    FE->>BE: POST /api/admin/interns/:id/complete
    BE->>ST: Atomic Write internship_lifecycle_store.json (COMPLETED_ALUMNI)
    BE-->>FE: 200 OK → Pindah ke Arsip Alumni
```

