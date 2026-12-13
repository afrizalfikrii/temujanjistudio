# Temu Janji Studio — Workspace Undangan Digital

Selamat datang di workspace resmi **Temu Janji Studio**.  
Workspace ini sedang dirapikan secara bertahap menjadi arsitektur **monorepo `pnpm`** agar website utama, seluruh koleksi template undangan, dan data pelanggan mudah dikelola oleh pemula tanpa menyalin proyek berulang kali.

---

## Struktur Folder Saat Ini

| Folder / File | Fungsi |
|---|---|
| `00-DOKUMENTASI/` | Panduan proyek, catatan arsitektur, dan petunjuk pengelolaan berbahasa Indonesia. |
| `apps/web-utama/` | *(Target migrasi)* Aplikasi website utama **Temu Janji Studio** (katalog, harga, demo, FAQ, dan kontak WhatsApp). |
| `apps/invitations/` | *(Target migrasi)* Satu aplikasi undangan digital terpadu untuk seluruh template & data pesanan klien. |
| `packages/shared/` | *(Target migrasi)* Komponen dan fungsi bersama (countdown, salin rekening, form RSVP, ucapan tamu, pemutar musik, dan ikon). |
| `_backup/` | Arsip cadangan ZIP kondisi awal sebelum perapian dilakukan (tidak ikut dilacak Git). |
| `Aurelia — Luxury Classic/` | Proyek lama mandiri (sumber/referensi desain tema **PRESTIGE** / teknis: `aurelia`). |
| `Elora — Botanical Minimalist/` | Proyek lama mandiri (sumber/referensi desain tema **VERDANT** / teknis: `elora`). |
| `Modern Classic/` | Proyek lama mandiri (sumber/referensi desain tema **CLASSIQUE** / teknis: `modern-classic`). |
| `Roselle — Korean Romance/` | Proyek lama mandiri (sumber/referensi desain tema **TENDRE** / teknis: `roselle`). |
| `Sekar — Contemporary Javanese/` | Proyek lama mandiri (referensi awal sebelum perancangan ulang tema **PUSAKA** / teknis: `sekar`). |
| `Veloura — Modern Editorial/` | Proyek lama mandiri (sumber/referensi desain tema **MONOGRAPH** / teknis: `veloura`). |
| `WEBSITE UTAMA/` | Proyek lama website utama (sumber/referensi sebelum dimigrasi ke `apps/web-utama/`). |
| `package.json` | Konfigurasi utama workspace dan daftar perintah (`scripts`) monorepo. |
| `pnpm-workspace.yaml` | Memberi tahu `pnpm` bahwa paket monorepo hanya berada di `apps/*` dan `packages/*`. |
| `.gitignore` | Melindungi folder `node_modules/`, `dist/`, cache, file sementara, dan `_backup/` agar tidak masuk ke Git. |

---

## Koleksi Template Temu Janji Studio (The Timeless Archive)

1. **CLASSIQUE** — *Modern Classic* (URL publik: `/classique` · ID teknis: `modern-classic`)
2. **PRESTIGE** — *Luxury Classic* (URL publik: `/prestige` · ID teknis: `aurelia`)
3. **VERDANT** — *Botanical Minimalist* (URL publik: `/verdant` · ID teknis: `elora`)
4. **TENDRE** — *Korean Romance* (URL publik: `/tendre` · ID teknis: `roselle`)
5. **MONOGRAPH** — *Modern Editorial* (URL publik: `/monograph` · ID teknis: `veloura`)
6. **PUSAKA** — *Contemporary Javanese* (URL publik: `/pusaka` · ID teknis: `sekar`)

---

## Teknologi Dasar

- **React 19** + **TypeScript 5.7**
- **Vite 8** (untuk menjalankan server lokal dan build produksi)
- **pnpm** (pengelola paket monorepo agar hemat ruang disk)

---

## Perintah Dasar `pnpm` (Untuk Pemula)

Jalankan perintah berikut dari folder utama (`UNDANGAN PERNIKAHAN/`):

```powershell
# Memasang seluruh dependency monorepo (cukup 1x dari folder utama)
pnpm install

# Melihat daftar paket yang terdaftar di monorepo
pnpm list -r --depth -1
```

> **Catatan:** Pada Tahap 2 ini, folder `apps/` dan `packages/` baru berisi fondasi `package.json`. Perintah `dev` dan `build` akan aktif setelah proses migrasi kode pada tahap selanjutnya.

---

## Status Perapian Bertahap

- [x] **Tahap 1:** Backup ZIP, inisialisasi Git (`main`), commit awal (`dee05e8`), dan tag `backup-awal`.
- [x] **Tahap 2:** Pembangunan fondasi monorepo `pnpm`, konfigurasi workspace, dan dokumentasi awal.
- [x] **Tahap 3:** Migrasi bertahap `WEBSITE UTAMA` ke `apps/web-utama/` serta fondasi `apps/invitations/` dan `packages/shared/`.
- [x] **Tahap 4 (A–E):** Migrasi tema **CLASSIQUE** (`modern-classic`), **PRESTIGE** (`aurelia`), **VERDANT** (`elora`), **TENDRE** (`roselle`), dan **MONOGRAPH** (`veloura`).
- [ ] **Tahap 4F:** Finalisasi tema **PUSAKA** — *Contemporary Javanese* (`sekar`).
