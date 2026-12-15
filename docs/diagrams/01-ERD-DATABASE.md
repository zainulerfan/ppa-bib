# 01 — Entity Relationship Diagram (ERD) & Model Penyimpanan Data

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `scripts/dev_backend.cjs`, `src/internship/models.py`, `database/migrations/`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Memetakan seluruh entitas data PPA-BIB secara jujur sesuai mekanisme penyimpanan aktual, memisahkan **Model Relasional (SQLite / FastAPI)** dari **Model Penyimpanan Logis JSON & Private File Storage** yang digunakan backend aktif `scripts/dev_backend.cjs`.

---

## 1. Model Penyimpanan Logis Operasional (`scripts/dev_backend.cjs` — Atomic JSON + Private Storage)
*Status: `VERIFIED`*

```mermaid
erDiagram
    APPLICANT_RECORD {
        string id PK
        string name
        string email UK
        string nik UK
        string whatsapp_number
        string institution
        string major
        string domicile
        boolean is_local
        string current_stage
        string mcu_status
        string password_hash
        string role
        datetime created_at
        datetime updated_at
    }

    APPLICANT_DOCUMENT {
        string id PK
        string doc_type
        string original_filename
        string stored_filename
        int file_size_bytes
        datetime uploaded_at
    }

    REPLACEMENT_HISTORY {
        string previous_filename
        string new_filename
        string replaced_by
        datetime replaced_at
    }

    STAGE_HISTORY {
        string from_stage
        string to_stage
        string notes
        datetime transition_at
    }

    MCU_FOLLOWUP_STORE {
        string applicant_id PK
        string first_mcu_result
        string followup_status
        string instructions
        string deadline
        string admin_review_notes
    }

    INTERNSHIP_LIFECYCLE_STORE {
        string applicant_id PK
        string lifecycle_status
        json acceptance
        json placement
        json completion
    }

    SPDK_METADATA {
        string id PK
        string original_filename
        string stored_filename
        int file_size_bytes
        boolean active
        datetime updated_at
    }

    APPLICANT_RECORD ||--o{ APPLICANT_DOCUMENT : "memiliki (embedded)"
    APPLICANT_DOCUMENT ||--o{ REPLACEMENT_HISTORY : "mengarsipkan"
    APPLICANT_RECORD ||--o{ STAGE_HISTORY : "mencatat audit"
    APPLICANT_RECORD ||--o| MCU_FOLLOWUP_STORE : "1:1 via applicant.id"
    APPLICANT_RECORD ||--o| INTERNSHIP_LIFECYCLE_STORE : "1:1 via applicant.id"
```

### Keterangan Penyimpanan Operasional
- `storage/app/private/applicants_store.json`: Menyimpan `APPLICANT_RECORD`, `APPLICANT_DOCUMENT`, `REPLACEMENT_HISTORY`, dan `STAGE_HISTORY` secara atomik.
- `storage/app/private/mcu_followup_store.json`: Keyed by `applicant.id` (relasi 1:1).
- `storage/app/private/internship_lifecycle_store.json`: Keyed by `applicant.id` (relasi 1:1 untuk `SELECTION` → `ACTIVE_INTERN` → `COMPLETED_ALUMNI`).
- `storage/app/private/spdk/metadata.json` & `storage/app/private/applicants/{id}/*.pdf`: Penyimpanan file fisik PDF privat + folder `archive/`.

---

## 2. Skema Relasional SQLite (`database/database.sqlite` — Modul Internal Laravel)
*Status: `VERIFIED` (9 migrasi `Ran` di `database/migrations/`)*

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UK
        string password
        datetime created_at
    }

    INTERNSHIP_APPLICATIONS {
        int id PK
        string name
        string email UK
        string nik
        string password_hash
        string role
        string current_stage
        datetime created_at
    }

    RECRUITMENT_APPLICATIONS {
        int id PK
        string applicant_name
        string status
        datetime created_at
    }

    RECRUITMENT_PPE_REQUESTS {
        int id PK
        int recruitment_application_id FK
        datetime created_at
    }

    RECRUITMENT_UNIFORM_REQUESTS {
        int id PK
        int recruitment_application_id FK
        datetime created_at
    }

    RECRUITMENT_APPLICATIONS ||--o{ RECRUITMENT_PPE_REQUESTS : "memiliki (FK recruitment_application_id)"
    RECRUITMENT_APPLICATIONS ||--o{ RECRUITMENT_UNIFORM_REQUESTS : "memiliki (FK recruitment_application_id)"
```

> **Catatan:** Selain tabel domain di atas, SQLite Laravel juga memuat tabel standar framework (`cache`, `jobs`, `migrations`). Model FastAPI (`src/internship/models.py`) mendefinisikan relasi SQLAlchemy `Applicant` (1) → `Document` (N) dan `Applicant` (1) → `StageHistory` (N) sebagai referensi backend produksi (`IMPLEMENTED`).

