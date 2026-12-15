# 16 — Maintenance and Development Guide

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `IMPLEMENTED`

---

## 1. Menambah Halaman & Komponen Frontend
- Buat halaman baru di `frontend/src/pages/` dan daftarkan rutenya di `frontend/src/App.jsx`.
- Gunakan komponen reusable di `frontend/src/components/modular/` (`ModularModal`, `ModularCard`, `FormSection`, `ModularAccordion`, `ModularFormFooter`, `DocumentPreviewModal`) dan kelas tabel `.hc-table-*` di `frontend/src/index.css`.
- Gunakan hook `useToast()` dari `frontend/src/context/ToastContext.jsx` untuk seluruh umpan balik (jangan membuat komponen Toast lokal baru).

## 2. Menambah Endpoint Backend & Persistensi
- Tambahkan route baru di `scripts/dev_backend.cjs` (pastikan route spesifik didaftarkan **sebelum** route parameter umum).
- Wajib terapkan middleware autentikasi (`requireAdminAuth` atau verifikasi token `APPLICANT` dengan cek `payload.sub`).
- Wajib panggil `persistApplicantsState()` / `saveApplicantLifecycle()` / `saveApplicantMcuFollowup()` pada setiap mutasi data agar perubahan persisten lintas restart.

## 3. Aturan Agar Fitur Baru Tidak Merusak Fungsi Lama
1. Jangan pernah menjalankan `migrate:fresh` atau `db:wipe` pada database operasional.
2. Selalu jalankan `node --check scripts/dev_backend.cjs` dan `cd frontend && npm run build` sebelum commit.
3. Perbarui dokumen relevan di `docs/` dan tambahkan entri baru di `docs/changelog/` setiap kali ada perubahan signifikan.

