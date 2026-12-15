# 02 — Features and Modules

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Website Publik
| Modul | Lokasi | Status | Ringkasan Fungsi |
|---|---|---|---|
| Landing Page | `frontend/src/pages/LandingPage.jsx` | `VERIFIED` | Profil PPA, Nilai Inti resmi, Program Magang, Alur Seleksi, Persyaratan, Cerita Peserta, Peta Site BIB |
| Registrasi Peserta | `frontend/src/pages/RegisterPage.jsx` | `VERIFIED` | Pendaftaran akun berbasis email, validasi 9 kolom wajib, NIK 16 digit, WA 10–15 digit, password |
| Login Peserta | `frontend/src/pages/ApplicantLoginPage.jsx` | `VERIFIED` | Login menggunakan email & kata sandi (`APPLICANT`) |
| Cek Status | `frontend/src/pages/TrackStatusPage.jsx` | `VERIFIED` | Mengarahkan peserta ke `/peserta/dashboard` (jika login) atau `/login` (jika belum login) |

## 2. Dashboard Peserta (`/peserta/dashboard`)
- **Biodata & Progres Seleksi** (`VERIFIED`): Menampilkan nama, email, institusi, prodi, tahap aktif A–F, status penerimaan/aktif/alumni, dan riwayat perubahan status.
- **Pengelolaan Dokumen Persyaratan** (`VERIFIED`): 5 kartu terpisah (KTP, CV, KK, SPDK, Surat Pengantar) dengan status `Berhasil Diunggah` / `Belum Diunggah`, ukuran file, tanggal unggah, tombol `Lihat Berkas` (Center Modal PDF), `Unduh`, `Ganti Berkas` (konfirmasi + arsip), dan accordion `Riwayat Penggantian`.
- **Dokumen SPDK Resmi** (`VERIFIED`): Informasi dokumen SPDK terbaru dari Admin HC beserta tombol `Unduh SPDK`.
- **Follow Up MCU Kondisional** (`VERIFIED`): Hanya tampil jika Admin HC menetapkan hasil MCU pertama = `Perlu Follow Up`; mendukung unggah PDF maks. 5 MB dan otomatis terkunci setelah disetujui (`APPROVED`).

## 3. Portal HC (`/hc-login` & `/board`)
- **Pipeline Seleksi Tahap A–F** (`VERIFIED`): Daftar Semua Kandidat dan filter per tahap, pencarian, filter domisili, kartu statistik Total Kandidat, Export CSV, Template SPDK, dan Refresh dengan Toast.
- **Center Modal Modular (`CandidateDrawer.jsx`)** (`VERIFIED`): Kelola Status Tahap, Dokumen Persyaratan (preview PDF, unduh, ganti file dengan arsip, hapus dengan konfirmasi), Hasil MCU & Follow Up, Dokumen Hasil Follow Up, dan Riwayat Audit.
- **Manajemen Dokumen SPDK (`SpdkManagementPanel.jsx`)** (`VERIFIED`): Upload, ganti, pratinjau, unduh, dan hapus SPDK resmi (maks. 10 MB).
- **Peserta Magang Aktif** (`VERIFIED`): Kartu ringkasan (Total, Menunggu Mulai, Sedang Aktif, Mendekati Selesai, Per Departemen), pencarian, filter departemen/site/status, pengurutan, `Detail`, dan `Selesaikan Magang`.
- **Peserta Magang Selesai / Arsip Alumni** (`VERIFIED`): Kartu ringkasan (Total, Tahun, Departemen, Site), pencarian, filter tahun/departemen/site/hasil, pengurutan, `Detail Arsip`, dan `Export CSV Alumni (UTF-8)`.
- **Global Toast Notification (`ToastContext.jsx`)** (`VERIFIED`): Umpan balik Success, Error, Warning, dan Info di seluruh halaman.

