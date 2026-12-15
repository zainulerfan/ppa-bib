# 07 — Business Process and Workflow

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Alur Seleksi Linier (Tahap A sampai F) & Siklus Alumni

```mermaid
flowchart LR
    REG[Registrasi Email] --> A[Tahap A: Screening]
    A --> B[Tahap B: Briefing K3]
    B --> C[Tahap C: MCU]
    C -->|Perlu Follow Up| FU[Upload & Review Follow Up MCU]
    FU -->|Disetujui| D[Tahap D: Registrasi & SPDK]
    C -->|Aman / Fit| D
    D --> E[Tahap E: Mine Permit]
    E --> F[Tahap F: Onsite BIB]
    F -->|Tahap Akhir: DITERIMA| ACT[Peserta Magang Aktif]
    ACT -->|Selesaikan Magang| ALU[Peserta Magang Selesai / Arsip Alumni]
```

## 2. Ringkasan Tahapan Seleksi
| Tahap | Aktor | Aktivitas Utama |
|---|---|---|
| **Tahap A: Screening** | Admin HC | Verifikasi berkas awal, kesesuaian jurusan, dan validitas NIK |
| **Tahap B: Briefing K3** | Admin HC & Peserta | Penjadwalan induksi K3; peserta mulai dapat mengunggah 5 dokumen persyaratan |
| **Tahap C: MCU** | Admin HC & Peserta | Pemeriksaan kesehatan (Klinik Tirta); penetapan hasil MCU pertama & Follow Up kondisional |
| **Tahap D: Registrasi & SPDK** | Admin HC & Peserta | Pelengkapan KTP, CV, KK, SPDK bermaterai, dan Surat Pengantar Kampus |
| **Tahap E: Mine Permit** | Admin HC | Pengurusan izin masuk area tambang PT Borneo Indobara |
| **Tahap F: Onsite BIB** | Admin HC | Kedatangan, alokasi mess, dan keputusan penerimaan (`Tahap Akhir`) |

## 3. Aturan Kondisional Follow Up MCU
| Hasil MCU Pertama | Tampilan di Dashboard Peserta |
|---|---|
| `NOT_DONE` (Belum MCU) | Bagian Follow Up **tidak ditampilkan** |
| `SAFE` (Aman) | Bagian Follow Up **tidak ditampilkan** |
| `NEEDS_FOLLOWUP` (Perlu Follow Up) | **Ditampilkan** beserta instruksi, batas waktu, & form upload PDF |
| `APPROVED` (Disetujui Admin HC) | Ditampilkan sebagai riwayat; **upload baru dinonaktifkan** |
| `REVISION_REQUIRED` (Minta Ulang) | **Diaktifkan kembali** agar peserta mengunggah PDF pengganti |

## 4. Penerimaan, Magang Aktif & Arsip Alumni
- Klik **`Tahap Akhir`** pada Tahap F membuka `AcceptInternModal` (penempatan, departemen, site, mentor, periode). Setelah dikonfirmasi, kandidat pindah ke **Peserta Magang Aktif** tanpa menghapus riwayat seleksi.
- Klik **`Selesaikan Magang`** membuka `CompleteInternModal`. Setelah dikonfirmasi, peserta pindah ke **Peserta Magang Selesai (Arsip Alumni)** secara permanen (tanpa tombol hapus permanen).

