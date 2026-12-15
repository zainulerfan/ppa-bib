# 08 — Document Management

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Jenis Dokumen yang Didukung
| Kode / Jenis | Pengunggah | Batas Ukuran | Format | Tahap Aktif |
|---|---|---|---|---|
| `KTP` | Peserta / Admin HC | 5 MB | PDF (`.pdf`) | Tahap B – D |
| `CV` | Peserta / Admin HC | 5 MB | PDF (`.pdf`) | Tahap B – D |
| `KK` | Peserta / Admin HC | 5 MB | PDF (`.pdf`) | Tahap B – D |
| `SPDK` | Peserta / Admin HC | 5 MB | PDF (`.pdf`) | Tahap B – D |
| `SURAT_PENGANTAR` | Peserta / Admin HC | 5 MB | PDF (`.pdf`) | Tahap B – D |
| Follow Up MCU | Peserta | 5 MB | PDF (`.pdf`) | Kondisional (`NEEDS_FOLLOWUP`) |
| SPDK Resmi (Template) | Admin HC saja | 10 MB | PDF (`.pdf`) | Kapan saja |

## 2. Validasi Keamanan Upload
1. **Frontend:** Atribut `accept=".pdf,application/pdf"`, pengecekan `file.type === 'application/pdf'`, ekstensi `.pdf`, dan batas ukuran file sebelum dikirim.
2. **Backend:** Validasi ekstensi `.pdf`, MIME type `application/pdf`, **magic bytes `%PDF-`** pada buffer biner, dan batas byte maksimal.

## 3. Preview, Download, Penggantian & Pengarsipan
- **Preview PDF:** Dibuka di **Center Modal** (`DocumentPreviewModal.jsx`) menggunakan `Blob URL` dari endpoint terautentikasi (`/view`), tanpa membuka tab baru dan tanpa URL publik.
- **Download:** Melalui endpoint `/download` terautentikasi dengan nama file asli.
- **Penggantian File:** Meminta konfirmasi pengguna, mengarsipkan file lama ke `storage/app/private/applicants/{id}/archive/`, mencatat metadata ke `replacement_history`, dan menampilkan riwayat melalui `ModularAccordion`. Jika upload gagal, file lama tetap aktif.
- **Penghapusan (Admin HC saja):** Memerlukan konfirmasi (`ConfirmActionModal`), memindahkan file ke `archive/`, dan mencatat log ke `stage_histories`.

