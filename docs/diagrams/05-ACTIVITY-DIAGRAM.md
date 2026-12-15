# 05 — Activity Diagram

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `RegisterPage.jsx`, `ApplicantDashboardPage.jsx`, `BoardPage.jsx`, `CandidateDrawer.jsx`, `AcceptInternModal.jsx`, `CompleteInternModal.jsx`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Menggambarkan aktivitas operasional dari registrasi peserta, verifikasi HC, seleksi Tahap A–F, MCU Follow Up kondisional, hingga pengarsipan alumni.

```mermaid
flowchart TD
    START([Mulai]) --> REG["Peserta: Isi Form Registrasi (Email, NIK, WA, Biodata, Password)"]
    REG --> VAL{"Validasi Frontend & Backend OK?"}
    VAL -->|Tidak| WARN["Tampilkan Toast WARNING/ERROR & Fokus Kolom"] --> REG
    VAL -->|Ya| SAVE_REG["Simpan ke applicants_store.json (Tahap A)"]
    SAVE_REG --> LOGIN["Peserta: Login Email → Dashboard Peserta"]
    LOGIN --> SCR["Admin HC: Verifikasi Tahap A → Pindah Tahap B (Briefing)"]
    SCR --> DOCS["Peserta: Upload 5 PDF Persyaratan + Preview/Ganti Berkas"]
    DOCS --> MCU["Admin HC: Pindah Tahap C & Atur Hasil MCU Pertama"]
    MCU --> MCU_DEC{"Perlu Follow Up?"}
    MCU_DEC -->|Ya: NEEDS_FOLLOWUP| FU_UP["Peserta: Upload PDF Follow Up MCU"]
    FU_UP --> FU_REV{"Admin HC Review Follow Up"}
    FU_REV -->|Minta Ulang| FU_UP
    FU_REV -->|Disetujui: APPROVED| STAGE_D["Admin HC: Tahap D (SPDK) → Tahap E (Mine Permit) → Tahap F (Onsite)"]
    MCU_DEC -->|Aman: SAFE| STAGE_D
    STAGE_D --> ACC["Admin HC: Klik Tahap Akhir → AcceptInternModal → Peserta Magang Aktif"]
    ACC --> COMP["Admin HC: Klik Selesaikan Magang → CompleteInternModal → Arsip Alumni"]
    COMP --> END([Selesai — Riwayat Tersimpan Permanen])
```

