# 05 — Database and Storage

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Penyimpanan Permanen Operasional (`scripts/dev_backend.cjs`)
Seluruh data operasional backend lokal disimpan secara permanen di direktori privat `storage/app/private/` (dikecualikan dari Git):

| File / Direktori | Jenis Data | Mekanisme Tulis |
|---|---|---|
| `storage/app/private/applicants_store.json` | Data seluruh kandidat, tahapan A–F, MCU, dokumen, `stage_histories` | Atomic write (`.tmp` → `renameSync`) |
| `storage/app/private/registered_applicants.json` | Cadangan pendaftar baru | Atomic write |
| `storage/app/private/internship_lifecycle_store.json` | Status penerimaan, penempatan aktif, penyelesaian, & riwayat alumni | Atomic write |
| `storage/app/private/mcu_followup_store.json` | Hasil MCU pertama, instruksi, batas waktu, dokumen & riwayat Follow Up | Atomic write |
| `storage/app/private/spdk/metadata.json` & `*.pdf` | Metadata & file fisik SPDK resmi | Disk privat |
| `storage/app/private/applicants/{id}/*.pdf` | File fisik PDF peserta + subfolder `archive/` untuk versi lama | Disk privat |

### Data di RAM vs Permanen
- **RAM saja:** `revokedTokens` (daftar token yang sudah logout selama sesi proses Node.js berjalan).
- **Permanen (Disk):** Seluruh data akun peserta, lamaran, tahapan seleksi, MCU, Follow Up, SPDK, Peserta Magang Aktif, Arsip Alumni, dan file PDF fisik.

## 2. Database SQLite (Modul Internal Laravel)
- **Lokasi:** `database/database.sqlite` (dikecualikan dari Git).
- **Migrasi:** Seluruh 9 migrasi di `database/migrations/` berstatus `Ran`, termasuk migrasi non-destruktif `2026_12_15_000001_add_auth_fields_to_internship_applications_table.php` yang menambahkan kolom `email`, `password_hash`, dan `role` pada tabel `internship_applications` tanpa menghapus data lama.

## 3. Klasifikasi Data
1. **Data Operasional:** Tahapan seleksi A–F, penempatan, status magang.
2. **Data Akun:** Email (lowercase, unik), `password_hash` (`scryptSync`), role (`APPLICANT` / `HR_ADMIN`).
3. **Data Dokumen:** File PDF privat + metadata (nama asli, ukuran, tanggal unggah, `replacement_history`).
4. **Data Riwayat:** `stage_histories`, `internship_history`, `mcu_followup.history`.
5. **Data Konfigurasi:** `.env` (lokal, tidak masuk Git), `frontend/vite.config.js`.

