# 04 — Backend API Documentation

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `scripts/dev_backend.cjs` (Port `8000`)  
**Status:** `VERIFIED`

---

## 1. Authentication & Health
| Method | Endpoint | Role | Auth | Status | Fungsi |
|---|---|---|---|---|---|
| `GET` | `/` | Publik | Tidak | `200` | Health check backend |
| `POST` | `/api/auth/login` | `HR_ADMIN` | Tidak | `200`/`401` | Login Administrator HC |
| `POST` | `/api/applicant-auth/login` | `APPLICANT` | Tidak | `200`/`401` | Login peserta menggunakan email & password |
| `POST` | `/api/applicant-auth/logout` | `APPLICANT` | Wajib | `200` | Revoke token sesi peserta |

## 2. Applicant Registration, Profile & Documents
| Method | Endpoint | Role | Auth | Status | Fungsi |
|---|---|---|---|---|---|
| `POST` | `/api/applicants` | Publik | Tidak | `201`/`400`/`409` | Registrasi calon peserta baru (email unik, NIK 16 digit) |
| `GET` | `/api/applicant-auth/me` | `APPLICANT` | Wajib | `200`/`401` | Profil & data lamaran milik peserta login |
| `GET` | `/api/applicant-auth/application` | `APPLICANT` | Wajib | `200`/`401` | Detail lamaran milik peserta login |
| `POST` | `/api/applicant-auth/documents` | `APPLICANT` | Wajib | `200`/`201`/`400` | Unggah / ganti PDF persyaratan (Tahap B–D, maks 5 MB, arsip versi lama) |
| `GET` | `/api/applicant-auth/documents/:docId/view` | `APPLICANT` | Wajib | `200`/`401`/`403`/`404` | Preview PDF inline milik peserta sendiri |
| `GET` | `/api/applicant-auth/documents/:docId/download` | `APPLICANT` | Wajib | `200`/`401`/`403`/`404` | Download PDF attachment milik peserta sendiri |
| `GET` | `/api/applicant-auth/documents/spdk` | `APPLICANT` | Wajib | `200`/`401` | Metadata dokumen SPDK resmi aktif |
| `GET` | `/api/applicant-auth/documents/spdk/download` | `APPLICANT` | Wajib | `200`/`401`/`404` | Download PDF SPDK resmi |
| `POST` | `/api/applicant-auth/mcu-followup/upload` | `APPLICANT` | Wajib | `200`/`201`/`400` | Unggah PDF hasil Follow Up MCU (hanya jika diminta Admin HC) |
| `GET`/`POST` | `/api/applicants/track/:nik` | Publik | Tidak | `410` | **Dinonaktifkan** (`410 Gone`), diganti login email |

## 3. Admin HC: Candidates, Stages, Documents & MCU
| Method | Endpoint | Role | Auth | Status | Fungsi |
|---|---|---|---|---|---|
| `GET` | `/api/applicants/board-summary` | `HR_ADMIN` | Wajib | `200` | Ringkasan pipeline Tahap A–F (hanya kandidat seleksi aktif) |
| `GET` | `/api/applicants/:id` | `HR_ADMIN` | Wajib | `200`/`404` | Detail kandidat beserta dokumen & riwayat |
| `PATCH` | `/api/applicants/:id` | `HR_ADMIN` | Wajib | `200`/`404` | Update field internal (screening, briefing, MCU, permit, onsite) |
| `PATCH` | `/api/applicants/:id/stage` | `HR_ADMIN` | Wajib | `200`/`404` | Pindahkan tahap A–F & catat `stage_histories` |
| `POST` | `/api/applicants/:id/documents` | `HR_ADMIN` | Wajib | `201`/`400` | Upload dokumen kandidat oleh Admin HC |
| `GET` | `/api/admin/applicants/:id/documents/:docId/view` | `HR_ADMIN` | Wajib | `200`/`404` | Preview PDF dokumen kandidat |
| `GET` | `/api/admin/applicants/:id/documents/:docId/download` | `HR_ADMIN` | Wajib | `200`/`404` | Download PDF dokumen kandidat |
| `PUT` | `/api/admin/applicants/:id/documents/:docId` | `HR_ADMIN` | Wajib | `200`/`400` | Ganti file PDF kandidat + arsip versi lama |
| `DELETE` | `/api/admin/applicants/:id/documents/:docId` | `HR_ADMIN` | Wajib | `200`/`404` | Hapus dokumen kandidat + arsip & log audit |
| `PUT` | `/api/admin/applicants/:id/mcu-followup` | `HR_ADMIN` | Wajib | `200`/`400` | Set hasil MCU pertama (`NOT_DONE`/`SAFE`/`NEEDS_FOLLOWUP`) |
| `PUT` | `/api/admin/applicants/:id/mcu-followup/review` | `HR_ADMIN` | Wajib | `200`/`400` | Review hasil Follow Up MCU (`APPROVED`/`REVISION_REQUIRED`) |

## 4. Admin HC: SPDK & Internship Lifecycle
| Method | Endpoint | Role | Auth | Status | Fungsi |
|---|---|---|---|---|---|
| `GET` | `/api/admin/documents/spdk` | `HR_ADMIN` | Wajib | `200` | Metadata SPDK resmi |
| `POST`/`PUT` | `/api/admin/documents/spdk` | `HR_ADMIN` | Wajib | `201`/`200` | Upload / perbarui PDF SPDK resmi (maks 10 MB) |
| `DELETE` | `/api/admin/documents/spdk` | `HR_ADMIN` | Wajib | `200` | Nonaktifkan / hapus SPDK resmi |
| `POST` | `/api/admin/applicants/:id/accept` | `HR_ADMIN` | Wajib | `200`/`400` | Terima kandidat Tahap F → Peserta Magang Aktif |
| `GET` | `/api/admin/interns/active` | `HR_ADMIN` | Wajib | `200` | Daftar seluruh Peserta Magang Aktif |
| `PUT` | `/api/admin/interns/:id/placement` | `HR_ADMIN` | Wajib | `200`/`404` | Perbarui data penempatan Peserta Magang Aktif |
| `POST` | `/api/admin/interns/:id/complete` | `HR_ADMIN` | Wajib | `200`/`400` | Selesaikan masa magang → Arsip Alumni |
| `GET` | `/api/admin/interns/completed` | `HR_ADMIN` | Wajib | `200` | Daftar seluruh Arsip Alumni (Peserta Magang Selesai) |

### Contoh Request & Response (Disamarkan)
```http
POST /api/applicant-auth/login
Content-Type: application/json

{"email": "peserta.contoh@example.com", "password": "********"}
```
```json
{
  "access_token": "<REDACTED_JWT_OR_HMAC_TOKEN>",
  "token_type": "bearer",
  "user": {
    "id": "app-1790000000000",
    "name": "Peserta Contoh",
    "email": "peserta.contoh@example.com",
    "role": "APPLICANT"
  }
}
```

