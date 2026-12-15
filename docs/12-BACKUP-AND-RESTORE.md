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

## 3. Prosedur Simulasi Pemulihan Aman (Dry-Run Restore)
Sebelum menguji pemulihan pada lingkungan aktif, lakukan simulasi ke folder terpisah tanpa menyentuh data operasional:
```powershell
$sim = "D:\backup-ppa-bib-simulasi"
Remove-Item -Recurse -Force $sim -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force "$dest\private" "$sim\private"
# Validasi seluruh file JSON (termasuk subfolder seperti spdk/metadata.json) dapat di-parse tanpa error
Get-ChildItem "$sim\private" -Recurse -Filter *.json | ForEach-Object {
  Get-Content $_.FullName -Raw | ConvertFrom-Json | Out-Null
  Write-Output "VALID JSON: $($_.FullName)"
}
# Verifikasi keberadaan backup database SQLite
if (Test-Path "$dest\database.sqlite") { Write-Output "SQLITE_BACKUP=OK" } else { Write-Output "SQLITE_BACKUP=MISSING" }
# Verifikasi jumlah file PDF peserta & SPDK cocok dengan sumber
$srcPdf = (Get-ChildItem "D:\ppa-bib\storage\app\private" -Recurse -Filter *.pdf).Count
$simPdf = (Get-ChildItem "$sim\private" -Recurse -Filter *.pdf).Count
Write-Output "PDF_SOURCE=$srcPdf PDF_BACKUP=$simPdf"
```

## 4. Prosedur Pemulihan (Restore) & Verifikasi
1. Hentikan proses backend (`dev_backend.cjs`).
2. Salin kembali folder `private` ke `D:\ppa-bib\storage\app\private` dan `database.sqlite` ke `D:\ppa-bib\database\database.sqlite`.
3. Jalankan kembali backend (`node scripts/dev_backend.cjs`).
4. Verifikasi: login Admin HC, login Peserta, periksa jumlah kandidat/aktif/alumni, uji preview PDF dokumen, dan cek riwayat tahapan.

