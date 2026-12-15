# 09 — UI/UX Design System

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Identitas Warna Resmi PPA-BIB (Sesuai `ppa.co.id`)
| Token | Kode HEX | Penggunaan |
|---|---|---|
| Merah PPA | `#E4000C` | Tombol primer, garis aksen atas navbar, highlight aktif |
| Merah Hover | `#C4141B` | Hover tombol primer |
| Hitam / Charcoal | `#282829` | Navbar Portal HC, header modal, tombol sekunder gelap |
| Latar Utama | `#F1F1F1` | Background halaman |
| Kartu / Permukaan | `#FFFFFF` | Kartu, tabel, modal |
| Border Umum | `#DDDDDD` | Border kartu & panel |
| Teks Judul Halaman | `#202124` | Judul halaman (`font-weight: 800`) |
| Header Tabel | `#28323F` / bg `#F1F3F6` | Header kolom tabel (`font-weight: 700`) |
| Isi Tabel Utama | `#303846` | Teks sel tabel (`font-weight: 500–600`) |
| Teks Sekunder / Meta | `#596579` | Deskripsi, metadata, label (`font-weight: 500`) |
| Border Tabel & Zebra | `#D5DAE1` / `#F8F9FB` | Pemisah baris & baris genap tabel |

## 2. Tipografi & Komponen Modular
- **Font Keluarga:** `Plus Jakarta Sans` (dimuat di `frontend/index.html`, diatur di `frontend/src/index.css`).
- **Standar Tabel Reusable (`index.css`):** `.hc-table-container`, `.hc-table`, `.hc-table-head-row`, `.hc-table-th`, `.hc-table-body`, `.hc-table-td`, `.hc-table-name`, `.hc-table-primary`, `.hc-table-meta`, `.hc-badge`.
- **Center Modal Modular:** Seluruh detail/edit Portal HC menggunakan `ModularModal.jsx` (muncul di tengah layar, bukan drawer kanan), dilengkapi `ModularCard`, `FormSection`, `ModularAccordion`, `ModularFormFooter`, dan `DocumentPreviewModal`.
- **Global Toast Notification:** Posisi `fixed top-[96px] left-1/2 -translate-x-1/2 z-[120]`, lebar maksimal `440px`, mendukung 4 warna standar: Success (`#DCFCE7`/`#166534`), Error (`#FEE2E2`/`#991B1B`), Warning (`#FEF3C7`/`#92400E`), Info (`#DBEAFE`/`#1E40AF`).
- **Loading Animation:** `PPALoader.jsx` menggunakan GIF animasi resmi PPA (`frontend/src/assets/ppa-logo-animation.gif`) dengan fallback `/ppa-logo.png` dan dukungan `prefers-reduced-motion`.

