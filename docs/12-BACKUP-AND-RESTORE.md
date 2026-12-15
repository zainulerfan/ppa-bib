# 12 — Backup and Restore

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `IMPLEMENTED`

---

> **PENTING:** GitHub hanya menyimpan **source code**. GitHub **bukan** tempat backup database maupun dokumen pribadi peserta.

## 1. Data yang Wajib Dicadangkan
1. Seluruh folder `storage/app/private/` (mencakup `applicants_store.json`, `registered_applicants.json`, `internship_lifecycle_store.json`, `mcu_followup_store.json`, `spdk/`, dan `applicants/`).
2. Database SQLite `database/database.sqlite` (jika modul Laravel digunakan).
3. File konfigurasi lingkungan `.env` (simpan terpisah di brankas terenkripsi).

## 2. Prosedur Backup (Windows PowerShell)
```powershell
$date = Get-Date -Format "yyyyMMdd_HHmmss"
$dest = "D:\backup-ppa-bib\$date"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item -Recurse -Force "D:\ppa-bib\storage\app\private" "$dest\private"
Copy-Item -Force "D:\ppa-bib\database\database.sqlite" "$dest\database.sqlite"
```

## 3. Prosedur Pemulihan (Restore) & Verifikasi
1. Hentikan proses backend (`dev_backend.cjs`).
2. Salin kembali folder `private` ke `D:\ppa-bib\storage\app\private` dan `database.sqlite` ke `D:\ppa-bib\database\database.sqlite`.
3. Jalankan kembali backend (`node scripts/dev_backend.cjs`).
4. Verifikasi: login Admin HC, login Peserta, periksa jumlah kandidat/aktif/alumni, uji preview PDF dokumen, dan cek riwayat tahapan.
