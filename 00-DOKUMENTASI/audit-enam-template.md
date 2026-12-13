# Audit Teknis Enam Template Undangan — Temu Janji Studio

Dokumen ini mencatat hasil pemeriksaan menyeluruh terhadap **keenam folder proyek template lama** sebelum dimigrasikan ke `apps/invitations/`.  
**Status folder lama:** Tidak ada file yang diubah, dipindah, atau dihapus.

---

## 1. Versi Teknologi & Struktur Folder Umum

Seluruh 6 proyek lama merupakan proyek mandiri ekspor Figma Make dengan **stack identik**:

| Teknologi | Versi di `package.json` | Catatan |
|---|---|---|
| React & React DOM | `^19.0.0` | Dipakai sebagai library UI |
| TypeScript | `^5.7.0` | Mode `strict: true`, path alias `@/*` ke `./src/*` |
| Vite | `^8.1.7` + `@vitejs/plugin-react` `^6.0.0` | Dilengkapi plugin internal Figma Make di `vite.config.ts` |
| Tailwind CSS | `^4.0.0` + `@tailwindcss/vite` `^4.0.0` | `@import "tailwindcss";` ada di `src/index.css`, tetapi JSX seluruhnya memakai class CSS manual |
| Formatter & Runtime | `oxfmt` `^0.76.0`, Node `22`, `pnpm` `10.34.3` | Tercatat pada `.mise.toml` |

**Struktur folder di setiap template (sama di ke-6 folder):**
- Root config: `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `.gitattributes`, `.mise.toml`, `AGENTS.md`, `CLAUDE.md`
- Metadata Figma Make: `.figma/make/` (`site.json`, dll.)
- Publik: `public/favicon.png`, `public/.gitattributes`, dan `public/images/` *(khusus Elora, Modern Classic, Roselle, Sekar)*
- Kode sumber: `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/vite-env.d.ts`, dan `src/assets/` *(khusus Aurelia & Veloura)*
- **Folder yang belum ada di semua template**: `src/components/`, `src/data/`, `src/pages/`.

---

## 2. Ringkasan Perbandingan Keenam Template

| Aspek | Modern Classic | Aurelia | Elora | Roselle | Veloura | Sekar |
|---|---|---|---|---|---|---|
| **Subjudul / Gaya** | Timeless Classic | Luxury Classic | Botanical Minimalist | Korean Romance | Modern Editorial | Contemporary Javanese |
| **Pasangan Contoh** | Aruna & Banyu | Adrian & Aurelia | Raka & Elora | Minho & Roselle | Arkan & Veloura | **Sama persis dengan Modern Classic** |
| **Tanggal & Lokasi** | 22 Agu 2026 · Yogyakarta | 21 Nov 2026 · Jakarta | 17 Jan 2027 · Bogor | 18 Okt 2026 · Jakarta | 8 Agu 2027 · Jakarta | **Identik dengan Modern Classic** |
| **Baris `App.tsx` / `index.css`** | 470 / 1.127 baris | 588 / 1.402 baris | 587 / 1.389 baris | 478 / 1.392 baris | 440 / 876 baris | **470 / 1.127 baris (duplikat 100%)** |
| **Layar Pembuka (Cover)** | Fullscreen overlay, kunci scroll | Hero fullscreen + tombol buka | Hero split langsung, tanpa overlay | Hero fullscreen + scroll | Hero editorial langsung | **Identik dengan Modern Classic** |
| **Navigasi Melayang** | Ada (`floating-nav`) | Ada (`floating-nav`) | Tidak ada | Tidak ada | Tidak ada | **Identik dengan Modern Classic** |
| **Tombol Musik** | Ada (UI state saja, belum ada `<audio>`) | Tidak ada | Tidak ada | Tidak ada | Ada (UI state saja, belum ada `<audio>`) | **Identik dengan Modern Classic** |
| **Lokasi Gambar Lokal** | `public/images/` (`hero.png`, `portrait.png`, `garden.png`) | `src/assets/aurelia-hero.png` | `public/images/elora-hero.png` | `public/images/roselle-hero.png` | `src/assets/veloura-hero.png` | **Identik dengan Modern Classic** |
| **Total Ukuran Gambar Lokal** | `7,99 MB` (3 PNG) | `1,81 MB` (1 PNG + favicon) | `2,57 MB` (1 PNG + favicon) | `2,05 MB` (1 PNG + favicon) | `2,16 MB` (1 PNG + favicon) | **`7,99 MB` (duplikat persis)** |
| **Pendekatan Media Query** | Desktop-first (`760px`, `761–1050px`) | Mobile-first (`min-width: 768px`, `1200px`) | Desktop-first (`900px`, `600px`) | Desktop-first (`980px`, `640px`) | Desktop-first (`800px`) | **Identik dengan Modern Classic** |

---

## 3. Cara Data Pasangan Dimasukkan

Di semua template, **belum ada pemisahan data**:
- Nama mempelai, nama orang tua, akun Instagram, kutipan, daftar timeline kisah cinta, jadwal & alamat akad/resepsi, link Google Maps, nomor rekening bank, URL foto Unsplash, serta daftar ucapan awal masih ditulis langsung (*hardcoded*) di dalam JSX dan konstanta lokal di `src/App.tsx`.
- Tanggal hitung mundur (*countdown*) juga tertulis langsung di konstanta `weddingDate` atau fungsi `getCountdown()` di dalam `src/App.tsx`.

---

## 4. Perbandingan Fitur & Perbedaan Implementasi

1. **Section yang tersedia di semua template**:
   - Hero / Opening, Intro / Kutipan Pembuka, Profil Mempelai (*Bride & Groom*), *Love Story* (3–4 tahap), Detail Acara (2 sesi acara + link Google Maps), *Countdown*, Galeri Foto, *Wedding Gift*, *RSVP*, *Ucapan & Doa*, dan *Closing / Footer*.
2. **Countdown**:
   - Semuanya menghitung selisih waktu ke `weddingDate` tiap `1000ms` menggunakan `setInterval` untuk satuan *Hari, Jam, Menit, Detik*.
   - Di *Modern Classic* dan *Roselle* dipisah sebagai fungsi komponen `Countdown()` di file yang sama; di *Aurelia*, *Elora*, dan *Veloura* dihitung langsung di `App()`.
3. **Galeri**:
   - Semua memakai CSS Grid asimetris (3–4 foto), dilengkapi kutipan (*blockquote*) atau *figcaption*.
   - Kecuali *Modern Classic* (yang memakai 3 PNG lokal), seluruh template mengambil foto profil dan galeri tambahan dari URL eksternal **Unsplash**.
4. **Musik**:
   - *Aurelia*, *Elora*, dan *Roselle* tidak memiliki kontrol musik.
   - *Modern Classic* (*Sekar*) dan *Veloura* sudah memiliki tombol `musicOn` di UI, namun **baru mengubah tampilan tombol (`Aktif`/`Musik` atau `PLAY`/`PAUSE`) dan belum memutar file audio apa pun**.
5. **Wedding Gift (Salin Rekening)**:
   - Semua memakai `navigator.clipboard.writeText(...)` dengan state `copied` selama `1800ms`.
   - **Perbedaan penting**: *Elora* memiliki blok `try/catch` dengan fallback `document.execCommand("copy")` untuk browser lama/non-HTTPS; *Aurelia* dan *Roselle* memanggil `navigator.clipboard.writeText` langsung tanpa `?.` maupun fallback; *Modern Classic* dan *Veloura* memakai optional chaining `navigator.clipboard?.writeText`.
6. **RSVP**:
   - Semua template hanya mengubah state lokal `rsvpSent = true` saat form dikirim (belum ada penyimpanan permanen).
   - **Perbedaan field**:
     - *Aurelia*, *Elora*, *Veloura*: memakai `<select>` untuk kehadiran, `<select>` jumlah tamu, dan `<textarea>` pesan opsional (khusus *Elora* state sukses otomatis hilang setelah 4 detik; *Aurelia* & *Veloura* menyediakan tombol *"Ubah jawaban"*).
     - *Modern Classic* (*Sekar*): memakai `<input type="radio">` untuk kehadiran dan `<select>` jumlah tamu, tanpa kolom pesan RSVP.
     - *Roselle*: memakai `<input type="radio">` untuk kehadiran, `<select>` jumlah tamu, dan `<textarea>` pesan opsional.
7. **Ucapan & Doa (*Wishes*)**:
   - Semua menyimpan daftar ucapan sementara di `useState` (hilang saat halaman di-*refresh*).
   - *Elora* menyertakan properti `time` (`"2 jam lalu"`, `"Baru saja"`), sedangkan template lain hanya `name` dan `message`/`text`.
8. **Font (Google Fonts via `@import url(...)` di `src/index.css`)**:
   - *Aurelia*: `Italiana`, `Manrope`, `Parisienne`
   - *Elora*: `Italiana`, `DM Sans`, `Manrope`
   - *Modern Classic* (*Sekar*): `Cormorant Garamond`, `Manrope`
   - *Roselle*: `Italiana`, `Playfair Display`, `DM Sans`
   - *Veloura*: `Italiana`, `DM Sans`

---

## 5. Catatan Khusus Template *Sekar — Contemporary Javanese*

- Berdasarkan pemeriksaan file dan hash MD5, seluruh isi folder `Sekar — Contemporary Javanese/` **masih 100% identik (*byte-for-byte*) dengan folder `Modern Classic/`** (termasuk `App.tsx` berisi *Aruna & Banyu*, `index.css`, `site.json`, dan ketiga gambar di `public/images/`).
- Pada tahap migrasi berikutnya, *Modern Classic* akan dipertahankan sesuai aslinya, sedangkan *Sekar* perlu dibuatkan desain baru bernuansa *Contemporary Javanese*.
