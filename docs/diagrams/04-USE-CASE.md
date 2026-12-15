# 04 — Use Case Diagram

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `frontend/src/App.jsx`, `frontend/src/pages/`, `scripts/dev_backend.cjs`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Memetakan hak akses dan fitur aktual untuk masing-masing aktor: **Publik (Guest)**, **Peserta (`APPLICANT` — termasuk Magang Aktif & Alumni)**, dan **Administrator HC (`HR_ADMIN`)**.

```mermaid
flowchart LR
    GUEST["Aktor: Publik (Guest)"]
    APP["Aktor: Peserta (APPLICANT)"]
    HC["Aktor: Admin HC (HR_ADMIN)"]

    subgraph Publik["Website Publik"]
        UC1["Lihat Landing Page & Info Program"]
        UC2["Registrasi Akun Peserta (Email)"]
    end

    subgraph Peserta["Dashboard Peserta (/peserta/dashboard)"]
        UC3["Login Email & Logout"]
        UC4["Pantau Status Tahap A–F, Aktif, & Alumni"]
        UC5["Upload, Preview PDF, Download & Ganti Dokumen"]
        UC6["Download SPDK Resmi"]
        UC7["Upload Follow Up MCU (Kondisional)"]
    end

    subgraph AdminHC["Portal HC (/board)"]
        UC8["Login Portal HC & Logout"]
        UC9["Kelola Pipeline Tahap A–F & Biodata"]
        UC10["Preview, Download, Ganti & Hapus Dokumen Peserta"]
        UC11["Atur Hasil MCU & Review Follow Up MCU"]
        UC12["Upload, Update & Hapus SPDK Resmi"]
        UC13["Terima Kandidat Tahap F → Magang Aktif"]
        UC14["Selesaikan Magang → Arsip Alumni"]
        UC15["Filter, Cari, Urutkan & Export CSV"]
    end

    GUEST --> UC1 & UC2
    APP --> UC3 & UC4 & UC5 & UC6 & UC7
    HC --> UC8 & UC9 & UC10 & UC11 & UC12 & UC13 & UC14 & UC15
```

> **Catatan Hak Akses:** Peserta Magang Aktif dan Alumni tetap menggunakan role `APPLICANT` untuk login dan melihat status/riwayat miliknya sendiri (tidak memiliki akses ke data peserta lain maupun Portal HC).

