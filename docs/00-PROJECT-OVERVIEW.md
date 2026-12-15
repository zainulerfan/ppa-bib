# 00 — Project Overview

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `IMPLEMENTED`

---

## 1. Latar Belakang Project
PT Putra Perkasa Abadi (PPA) Site Borneo Indobara (BIB) menerima pendaftaran pemagangan dan Praktik Kerja Lapangan (PKL) dari berbagai universitas dan SMK. Pengelolaan secara manual menimbulkan risiko tercecernya dokumen persyaratan (KTP, CV, KK, SPDK, Surat Pengantar), keterlambatan pemantauan hasil Medical Check Up (MCU), serta sulitnya menelusuri riwayat peserta hingga menjadi alumni.

## 2. Tujuan Sistem
1. Menyediakan portal pendaftaran mandiri berbasis email bagi calon peserta magang.
2. Memberikan transparansi status tahapan seleksi (Tahap A–F) dan kebutuhan dokumen kepada peserta.
3. Memudahkan tim Human Capital (HC) mengelola pipeline seleksi, verifikasi berkas, MCU & Follow Up kondisional, SPDK resmi, hingga arsip alumni.
4. Menjamin keamanan data pribadi dan dokumen persyaratan dalam penyimpanan privat.

## 3. Pengguna Sistem
| Pengguna | Role | Akses Utama |
|---|---|---|
| Publik / Calon Pendaftar | Guest | Landing page (`/`), Registrasi (`/register`) |
| Calon Peserta & Peserta Magang | `APPLICANT` | Login (`/login`), Dashboard Peserta (`/peserta/dashboard`) |
| Administrator Human Capital | `HR_ADMIN` | Login HC (`/hc-login`), Portal HC (`/board`) |

## 4. Ruang Lingkup & Modul Utama
- **Website Publik** (`VERIFIED`): Landing page, informasi program & Nilai Inti PPA, peta lokasi Site BIB, registrasi akun peserta.
- **Dashboard Peserta** (`VERIFIED`): Pemantauan status, unggah/pratinjau/unduh/ganti dokumen persyaratan, unduh SPDK resmi, unggah Follow Up MCU kondisional.
- **Portal HC** (`VERIFIED`): Pipeline 6 tahap, Center Modal Modular, manajemen dokumen peserta & SPDK, manajemen Peserta Magang Aktif, Arsip Alumni, Export CSV, dan Global Toast Notification.

## 5. Batasan Sistem
- Sistem tidak mengirimkan notifikasi WhatsApp atau email otomatis secara eksternal (`PLANNED`).
- Backend operasional lokal menggunakan `scripts/dev_backend.cjs` dengan penyimpanan JSON atomik dan file privat; migrasi penuh ke backend FastAPI + PostgreSQL/SQLite produksi berada pada tahap persiapan (`PARTIAL`).

## 6. Kondisi Implementasi vs Rencana
| Fitur | Status |
|---|---|
| Landing Page, Registrasi Email, Login Peserta & Admin HC | `VERIFIED` |
| Pipeline Seleksi Tahap A–F & Persistensi Atomik | `VERIFIED` |
| Manajemen SPDK, Preview PDF Peserta & Admin, Arsip Penggantian | `VERIFIED` |
| MCU Follow Up Kondisional | `VERIFIED` |
| Peserta Magang Aktif, Arsip Alumni & Export CSV | `VERIFIED` |
| Global Toast Notification & Validasi Formulir | `VERIFIED` |
| Notifikasi Email / WhatsApp Otomatis | `PLANNED` |
| Deployment Server Produksi & HTTPS | `PLANNED` |

