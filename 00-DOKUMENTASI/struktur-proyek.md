# Dokumentasi Struktur Proyek — Temu Janji Studio

Dokumen ini menjelaskan cara kerja struktur folder monorepo **Temu Janji Studio** agar mudah dipahami dan aman dikelola.

---

## 1. Mengapa Menggunakan Monorepo `pnpm`?

Sebelumnya, setiap template undangan dan website utama berdiri sebagai folder aplikasi terpisah. Jika dilanjutkan seperti itu:
- Setiap pesanan baru harus menyalin satu proyek penuh.
- File `node_modules` membengkak karena terduplikasi di setiap folder.
- Perbaikan kecil (misalnya tombol salin rekening atau form RSVP) harus diulang di 6 tempat berbeda.

Dengan **monorepo `pnpm`**:
- **Hemat penyimpanan**: dependency seperti React dan Vite dikelola dari satu tempat di root workspace.
- **Mudah dirawat**: komponen bersama cukup ditulis satu kali di `packages/shared/`.
- **Mudah diedit pemula**: nantinya di `apps/invitations/`, data pasangan pengantin (nama, tanggal, alamat, rekening, foto) dipisahkan dari file desain template.

---

## 2. Pembagian Wilayah Folder (Lama vs Baru)

Saat ini workspace memiliki **dua zona** yang sengaja dipisahkan agar proses perapian aman:

### A. Zona Monorepo Baru (Dikelola oleh `pnpm-workspace.yaml`)
Hanya folder di dalam `apps/*` dan `packages/*` yang dikenali sebagai paket monorepo:
- `apps/web-utama/` (`@temu-janji/web-utama`)  
  Berisi website katalog utama **Temu Janji Studio**.
- `apps/invitations/` (`@temu-janji/invitations`)  
  Berisi seluruh tema undangan digital (*CLASSIQUE* / `modern-classic`, *PRESTIGE* / `aurelia`, *VERDANT* / `elora`, *TENDRE* / `roselle`, *MONOGRAPH* / `veloura`, *PUSAKA* / `sekar`) beserta data masing-masing undangan/klien.
- `packages/shared/` (`@temu-janji/shared`)  
  Berisi komponen, hook, tipe data, dan utilitas yang dipakai ulang oleh aplikasi di dalam `apps/`.

### B. Zona Proyek Lama (Referensi / Sumber Asli)
Ketujuh folder lama di root (`WEBSITE UTAMA/` dan 6 folder template) **tidak masuk** ke `pnpm-workspace.yaml`.  
Artinya, menjalankan `pnpm install` di root **tidak akan mengubah, menimpa, atau mengganggu** folder-folder lama tersebut.

---

## 3. Penjelasan File Konfigurasi Root

- `package.json`: menyimpan skrip pintasan monorepo seperti `pnpm run dev:web`, `pnpm run dev:invitations`, `pnpm run build`, dan `pnpm run typecheck`.
- `pnpm-workspace.yaml`: daftar folder paket monorepo (`apps/*` dan `packages/*`).
- `.gitignore`: daftar file/folder yang diabaikan Git (`node_modules/`, `dist/`, `.vite/`, `.cache/`, `_backup/`, file log, dan `.env*`).

---

## 4. Aturan Keselamatan Kerja

1. Selalu cek `git status` sebelum dan sesudah melakukan perubahan besar.
2. Jangan menghapus folder proyek lama sebelum proses migrasi selesai diverifikasi berjalan normal.
3. Jangan mengubah isi folder `_backup/` secara manual agar cadangan kondisi awal tetap bersih.
