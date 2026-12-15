# 17 — Git and GitHub Workflow

**Pembaruan Terakhir:** 2026-12-15  
**Status:** `VERIFIED`

---

## 1. Repository & Branch Utama
- **Repository:** https://github.com/zainulerfan/ppa-bib
- **Branch Utama:** `main`

## 2. Standar Conventional Commits
Format: `type(scope): deskripsi singkat`

| Type | Penggunaan |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Dokumentasi & changelog |
| `style` | Perubahan tampilan / CSS / tipografi |
| `refactor` | Perapian struktur kode tanpa ubah perilaku |
| `test` | Penambahan atau pembaruan pengujian |
| `chore` | Pemeliharaan, `.gitignore`, dependensi |

## 3. Alur Commit & Push Aman
```bash
git status
# Pastikan tidak ada .env, database.sqlite, storage/app/private/*, atau node_modules/
git add <file-yang-aman>
git commit -m "docs(project): add comprehensive PPA-BIB technical documentation"
git push origin main
```

> **Larangan Mutlak:** Jangan menjalankan `git push --force`, `git reset --hard`, atau `git clean -fd` pada branch `main`, dan jangan pernah mengunggah kredensial atau data pribadi peserta.

