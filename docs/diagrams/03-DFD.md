# 03 — Data Flow Diagram (DFD)

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `scripts/dev_backend.cjs`, `frontend/src/pages/`  
**Status:** `VERIFIED`

---

## Tujuan Diagram
Menggambarkan aliran data dari entitas eksternal (`Peserta`, `Admin HC`) ke proses-proses utama sistem dan penyimpanan data.

## 1. DFD Level 0 (Context Diagram)
```mermaid
flowchart LR
    PESERTA["Calon Peserta / Magang"] -->|Data Registrasi, Login, PDF Dokumen, Follow Up MCU| SYS(("Sistem PPA-BIB"))
    SYS -->|Status Seleksi, Preview/Download PDF, Template SPDK| PESERTA
    ADMIN["Administrator HC"] -->|Login, Update Tahap A-F, MCU, SPDK, Penerimaan, Kelulusan| SYS
    SYS -->|Daftar Kandidat, Aktif, Alumni, Preview PDF, Export CSV| ADMIN
```

## 2. DFD Level 1
```mermaid
flowchart TB
    P["Peserta"] --> P1["1.0 Registrasi & Autentikasi"]
    A["Admin HC"] --> P1
    P1 <--> D1[("D1: applicants_store.json")]

    P --> P2["2.0 Pengelolaan Dokumen & SPDK"]
    A --> P2
    P2 <--> D1
    P2 <--> D4[("D4: Private PDF Storage & SPDK")]

    A --> P3["3.0 Pipeline Seleksi A–F & MCU Follow Up"]
    P --> P3
    P3 <--> D1
    P3 <--> D2[("D2: mcu_followup_store.json")]

    A --> P4["4.0 Siklus Magang Aktif & Arsip Alumni"]
    P4 <--> D1
    P4 <--> D3[("D3: internship_lifecycle_store.json")]
    P4 -->|Export CSV UTF-8| A
```

