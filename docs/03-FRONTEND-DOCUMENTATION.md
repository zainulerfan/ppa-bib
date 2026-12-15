# 03 — Frontend Documentation

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Stack & Konfigurasi
- **Framework:** React 18 + Vite 5 (`frontend/package.json`, `frontend/vite.config.js`).
- **Styling:** Tailwind CSS (`frontend/tailwind.config.js`, `frontend/src/index.css`) dengan font `Plus Jakarta Sans`.
- **Entry Point:** `frontend/src/main.jsx` → `frontend/src/App.jsx`.
- **Build Production:** `cd frontend && npm run build` menghasilkan bundle di `frontend/dist/` (dikecualikan dari Git).

## 2. Routing (`frontend/src/App.jsx`)
| Path | Halaman | Proteksi |
|---|---|---|
| `/` | `LandingPage` | Publik |
| `/register` | `RegisterPage` | Publik |
| `/login` | `ApplicantLoginPage` | Publik |
| `/cek-status` | `TrackStatusPage` | Redirect ke `/peserta/dashboard` atau `/login` |
| `/peserta/dashboard` | `ApplicantDashboardPage` | Token `ppa_applicant_token` |
| `/hc-login` | `LoginPage` | Publik (khusus Admin HC) |
| `/board` | `BoardPage` | `ProtectedRoute` (`ppa_token`) |

## 3. State Management & API Client
- **AuthContext** (`frontend/src/context/AuthContext.jsx`): Mengelola sesi login Admin HC (`ppa_token`, `ppa_user`).
- **ToastContext** (`frontend/src/context/ToastContext.jsx`): Menyediakan `ToastProvider`, `useToast()`, `extractSafeErrorMessage()`, dan `formatMissingFieldsMessage()`.
- **API Client** (`frontend/src/api/axios.js`): Menyediakan `api` (Admin HC), `applicantApi` (Peserta), dan `publicApi` (Publik).

## 4. Tabel Komponen Aktual
| Komponen | Lokasi | Fungsi | Pengguna |
|---|---|---|---|
| `Navbar` | `frontend/src/components/Navbar.jsx` | Header Portal HC & tombol logout | Admin HC |
| `ProtectedRoute` | `frontend/src/components/ProtectedRoute.jsx` | Guard route `/board` + `PPALoader` | Admin HC |
| `PPALoader` | `frontend/src/components/PPALoader.jsx` | Animasi loading GIF resmi PPA + fallback | Semua pengguna |
| `CandidateDrawer` | `frontend/src/components/CandidateDrawer.jsx` | Center Modal Modular detail & kelola kandidat | Admin HC |
| `SpdkManagementPanel` | `frontend/src/components/SpdkManagementPanel.jsx` | Center Modal manajemen SPDK resmi | Admin HC |
| `AcceptInternModal` | `frontend/src/components/AcceptInternModal.jsx` | Modal konfirmasi penerimaan peserta magang | Admin HC |
| `CompleteInternModal` | `frontend/src/components/CompleteInternModal.jsx` | Modal penyelesaian magang ke arsip alumni | Admin HC |
| `InternDetailModal` | `frontend/src/components/InternDetailModal.jsx` | Modal detail peserta aktif & arsip alumni | Admin HC |
| `ModularModal` | `frontend/src/components/modular/ModularModal.jsx` | Kerangka Center Modal reusable | Admin HC |
| `DocumentPreviewModal` | `frontend/src/components/modular/DocumentPreviewModal.jsx` | Modal pratinjau PDF terautentikasi | Admin HC & Peserta |
| `ToastNotification` / `ToastStack` | `frontend/src/components/modular/ToastNotification.jsx` | Notifikasi Toast top-center 4 varian | Semua pengguna |
| `ModularCard`, `FormSection`, `ModularAccordion`, `ModularFormFooter`, `ConfirmActionModal` | `frontend/src/components/modular/` | Primitif UI modular | Admin HC & Peserta |
| `KanbanBoard`, `KanbanColumn`, `KanbanCard` | `frontend/src/components/` | Komponen Kanban versi awal | `LEGACY` |

