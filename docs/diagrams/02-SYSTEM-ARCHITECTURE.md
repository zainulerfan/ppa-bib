# 02 — System Architecture Diagram

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `frontend/vite.config.js`, `frontend/src/api/axios.js`, `scripts/dev_backend.cjs`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Menjelaskan interaksi antara pengguna, Frontend React + Vite, Backend API Node.js, Modul Laravel opsional, penyimpanan JSON atomik, SQLite, dan Private File Storage.

```mermaid
flowchart TB
    subgraph Clients["Pengguna (Browser Desktop & Mobile)"]
        G[Publik / Pendaftar]
        P[Peserta / APPLICANT]
        A[Admin HC / HR_ADMIN]
    end

    subgraph FE["Frontend SPA — React + Vite (:3000)"]
        PUB["LandingPage & RegisterPage"]
        DASH["ApplicantLoginPage & ApplicantDashboardPage"]
        HC["LoginPage & BoardPage (Modular Modals + Global Toast)"]
        AX["Axios Clients: publicApi | applicantApi | api"]
    end

    subgraph BE["Backend API Utama — Node.js (:8000)"]
        AUTH["Auth & Anti-IDOR Guard (HMAC-SHA256 + scrypt)"]
        API["REST API Endpoints (Applicants, Docs, MCU, SPDK, Lifecycle)"]
    end

    subgraph STORAGE["Private Storage (storage/app/private/)"]
        JSON["Atomic JSON Stores (applicants, lifecycle, mcu_followup, spdk)"]
        PDF["Private PDF Files + archive/"]
    end

    subgraph LAR["Modul Internal Laravel (:8001 - Opsional)"]
        LAPP["Laravel App"]
        SQLITE[("database/database.sqlite")]
    end

    G --> PUB
    P --> DASH
    A --> HC
    PUB & DASH & HC --> AX
    AX -->|HTTP/JSON & Multipart| AUTH
    AUTH --> API
    API -->|Atomic Write| JSON
    API -->|Binary %PDF- Read/Write| PDF
    LAPP --> SQLITE
```

## Keterangan Komponen
- **Autentikasi Terpisah:** `api` menggunakan `ppa_token` (`HR_ADMIN`), `applicantApi` menggunakan `ppa_applicant_token` (`APPLICANT`), dan `publicApi` tanpa token.
- **Private Storage:** Tidak ada URL publik untuk PDF; seluruh akses file melalui endpoint `/view` dan `/download` terautentikasi.

