# 07 — Deployment Diagram

**Pembaruan Terakhir:** 2026-12-15  
**Sumber Aktual:** `frontend/vite.config.js`, `scripts/dev_backend.cjs`, `frontend/nginx.conf`, `docker-compose.yml`  
**Status:** Development `VERIFIED` | Production `PLANNED`

---

## 1. Lingkungan Development Lokal (`VERIFIED`)
```mermaid
flowchart LR
    DEV["Browser Lokal"] --> VITE["Vite Dev Server :3000"]
    VITE -->|Proxy /api| NODE["Node.js dev_backend.cjs :8000"]
    NODE --> PRIV["D:/ppa-bib/storage/app/private/"]
    DEV -.->|Opsional| LAR["Laravel php artisan serve :8001"]
    LAR --> SQLITE["database/database.sqlite"]
```

## 2. Rencana Lingkungan Production (`PLANNED` — Belum Di-deploy)
```mermaid
flowchart LR
    USER["Pengguna Internet (HTTPS :443)"] --> NGINX["Nginx Reverse Proxy + SSL"]
    NGINX -->|Static SPA| DIST["frontend/dist/"]
    NGINX -->|Proxy /api| PM2["Backend API Process (PM2/Systemd :8000)"]
    PM2 --> STORAGE["Private Storage (chmod 700, di luar webroot)"]
    PM2 --> DB[("Database Produksi + Backup Terjadwal")]
```

