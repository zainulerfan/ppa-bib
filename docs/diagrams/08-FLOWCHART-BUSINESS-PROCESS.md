# 08 — Business Process Flowchart (End-to-End)

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `BoardPage.jsx`, `ApplicantDashboardPage.jsx`, `scripts/dev_backend.cjs`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Menampilkan perjalanan lengkap calon peserta magang PT Putra Perkasa Abadi Site BIB mulai dari registrasi akun hingga menjadi arsip alumni permanen.

```mermaid
flowchart TD
    S0([Calon Peserta Mengakses Website PPA-BIB]) --> S1["Registrasi Akun Berbasis Email (/register)"]
    S1 --> S2["Tahap A: Screening Berkas Awal oleh Admin HC"]
    S2 --> S3["Tahap B: Penjadwalan Briefing K3"]
    S3 --> S4["Peserta Mengunggah 5 Dokumen PDF + Download SPDK Resmi"]
    S4 --> S5["Tahap C: Medical Check Up (Klinik Tirta)"]
    S5 --> C1{"Hasil MCU Pertama"}
    C1 -->|Perlu Follow Up| F1["Peserta Upload PDF Follow Up MCU"]
    F1 --> F2{"Review Admin HC"}
    F2 -->|Revisi| F1
    F2 -->|Disetujui| S6["Tahap D: Registrasi & Verifikasi SPDK"]
    C1 -->|Aman / Fit to Work| S6
    S6 --> S7["Tahap E: Pengajuan Mine Permit PT BIB"]
    S7 --> S8["Tahap F: Kedatangan Onsite BIB & Alokasi Mess"]
    S8 --> S9["Keputusan DITERIMA (Tahap Akhir → AcceptInternModal)"]
    S9 --> S10["Peserta Magang Aktif (Penempatan, Mentor, Periode)"]
    S10 --> S11["Selesaikan Masa Magang (CompleteInternModal)"]
    S11 --> S12(["Arsip Alumni Permanen & Export CSV UTF-8"])
```

