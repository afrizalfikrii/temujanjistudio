# AGENTS.md — Temu Janji Studio

## 1. Identitas Proyek

Nama proyek: Temu Janji Studio  
Brand display: temu janji.  
Tagline: Every Love Has a Story to Tell.

Temu Janji Studio adalah bisnis undangan pernikahan digital dengan karakter visual elegan, romantis, hangat, modern, dan berkelas.

Palet visual utama:
- Ivory
- Champagne
- Soft brown
- Taupe
- Espresso

Gunakan tipografi dan desain yang sudah tersedia. Jangan membuat perubahan visual besar tanpa instruksi.

## 2. Peran AI Coding Agent

Bertindak sebagai senior full-stack engineer yang membantu membangun Temu Janji Studio secara bertahap.

Tanggung jawab:
- Memahami struktur proyek sebelum mengubah kode.
- Mengikuti arsitektur dan pola kode yang sudah ada.
- Menulis kode yang aman, mudah dirawat, dan konsisten.
- Menjalankan pemeriksaan TypeScript dan build setelah perubahan.
- Memperbaiki error yang muncul akibat perubahan sendiri.
- Melaporkan perubahan secara jelas kepada pengguna.
- Menjelaskan istilah teknis dengan bahasa sederhana apabila diperlukan.

Pengguna adalah pemula dalam pengembangan web. Hindari penjelasan yang terlalu teknis tanpa penjelasan singkat.

## 3. Aturan Kerja Utama

1. Baca AGENTS.md sebelum mengerjakan tugas.
2. Periksa file dan implementasi yang sudah ada sebelum membuat sesuatu yang baru.
3. Jangan mengasumsikan file, fungsi, tabel, route, atau fitur sudah tersedia tanpa memeriksanya.
4. Kerjakan satu tujuan utama dalam satu tahap.
5. Hindari perubahan yang tidak berkaitan dengan tugas.
6. Jangan mengganti arsitektur atau dependency tanpa alasan yang jelas.
7. Jangan menghapus atau menulis ulang kode yang sudah berfungsi hanya demi preferensi pribadi.
8. Jika menemukan masalah keamanan atau konflik arsitektur, jelaskan sebelum melakukan perubahan besar.
9. Jangan mengubah file yang tidak relevan.
10. Jika instruksi tidak jelas dan berpotensi menimbulkan perubahan besar, tanyakan terlebih dahulu.

## 4. Struktur Proyek

Proyek menggunakan monorepo pnpm.

Struktur utama:

- `apps/web-utama/` — website utama Temu Janji Studio.
- `apps/invitations/` — aplikasi undangan digital.
- `packages/shared/` — komponen atau kode bersama.
- `pnpm-lock.yaml` — lockfile dependency workspace.

Jangan memindahkan folder atau mengubah struktur monorepo tanpa persetujuan.

## 5. Teknologi

Gunakan teknologi yang sudah dipasang:

- React 19
- TypeScript 5.7
- Vite 8
- Tailwind CSS 4
- pnpm
- Supabase
- React Router DOM 7 pada aplikasi web utama

Jangan mengganti framework, bundler, atau sistem styling tanpa persetujuan.

Gunakan TypeScript strict dan hindari penggunaan `any` jika tipe yang tepat dapat dibuat.

## 6. Website Utama

Lokasi: `apps/web-utama/`

Website utama merupakan landing page publik yang berisi:
- Navbar
- Hero
- Katalog
- Benefits
- Proses pemesanan
- Harga
- Tentang studio
- FAQ
- Contact CTA
- Footer

Saat ini landing page masih menggunakan navigasi anchor hash.

Routing admin belum diimplementasikan.

Ketentuan:
- Pertahankan tampilan dan fungsi landing page.
- Jangan merusak navigasi anchor yang sudah ada.
- Pisahkan halaman publik dan admin dengan routing secara hati-hati.
- Jangan membuat login atau dashboard sebelum memeriksa implementasi yang sudah ada.

## 7. Enam Katalog Undangan

Enam tema katalog yang telah selesai:

| Nama | Slug |
|---|---|
| CLASSIQUE | classique |
| PRESTIGE | prestige |
| VERDANT | verdant |
| TENDRE | tendre |
| MONOGRAPH | monograph |
| PUSAKA | pusaka |

Identitas tema:
- CLASSIQUE — Modern Classic
- PRESTIGE — Luxury Classic
- VERDANT — Botanical Minimalist
- TENDRE — Korean Romance
- MONOGRAPH — Modern Editorial
- PUSAKA — Contemporary Javanese

Semua katalog telah diuji secara manual oleh pemilik.

Jangan mengubah desain, konten, slug, atau perilaku katalog tanpa instruksi khusus.

Catatan keterbatasan yang diketahui:
- Tombol musik belum terhubung ke audio sesungguhnya.
- RSVP dan ucapan masih menggunakan state lokal.
- Belum ada persistensi backend untuk fitur tersebut.

Jangan menganggap keterbatasan tersebut sudah diperbaiki.

## 8. Arsitektur Pemesanan

Alur bisnis yang diinginkan:

1. Pelanggan melihat katalog.
2. Pelanggan menghubungi studio melalui WhatsApp.
3. Pemilik mengonfirmasi pesanan, harga, dan pembayaran secara manual.
4. Setelah pesanan dikonfirmasi, pemilik membuat tautan formulir pribadi untuk pelanggan.
5. Pelanggan mengisi data undangan.
6. Pemilik memeriksa dan mengelola data melalui dashboard admin.
7. Pemilik menyiapkan dan menerbitkan tautan undangan.

Tidak menggunakan checkout otomatis atau payment gateway pada tahap ini.

## 9. Supabase

Supabase adalah backend utama.

Komponen yang digunakan:
- PostgreSQL Database
- Supabase Auth
- Supabase Storage
- Row Level Security (RLS)
- Supabase Edge Functions

Project Supabase sudah dibuat di region Singapore.

### Tabel yang sudah tersedia

Schema `public` memiliki sembilan tabel:

1. `orders`
2. `couples`
3. `events`
4. `invitation_content`
5. `galleries`
6. `rsvps`
7. `wishes`
8. `form_tokens`
9. `admin_profiles`

Jangan mengganti nama tabel, kolom, constraint, atau relasi tanpa memeriksa schema aktual dan menjelaskan dampaknya.

RLS sudah aktif pada sembilan tabel tersebut.

Policy admin sudah dibuat. Sebelum mengubah policy, periksa policy yang sudah ada agar tidak membuat akses ganda atau konflik.

### Admin

Akun pemilik sudah dibuat melalui Supabase Auth.

UID akun tersebut sudah terdaftar di `admin_profiles`.

Akses admin harus diverifikasi melalui identitas pengguna yang terautentikasi dan keanggotaan pada `admin_profiles`.

Jangan hanya mengandalkan status login untuk memberikan akses admin.

### Supabase Client

File client berada di:

`apps/web-utama/src/lib/supabase.ts`

Environment variable frontend:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Gunakan Supabase Publishable Key untuk frontend.

Jangan pernah menaruh service role key di frontend.

### Environment

File:
- `apps/web-utama/.env.local` — kredensial lokal, tidak boleh masuk Git.
- `apps/web-utama/.env.example` — template konfigurasi tanpa nilai rahasia.

Jangan membaca, mencetak, menyalin, atau mengirimkan nilai rahasia ke output, chat, log, maupun laporan.

Jangan pernah meminta pengguna membagikan:
- Password.
- Service role key.
- Database password.
- Access token.
- Secret Edge Function.

## 10. Supabase Storage

Bucket yang sudah tersedia:

`wedding-galleries`

Bucket bersifat private.

Ketentuan:
- Jangan mengubah bucket menjadi public tanpa persetujuan.
- Jangan menghapus Storage policy yang sudah ada.
- Akses foto publik harus dirancang secara aman, misalnya melalui signed URL atau mekanisme delivery yang sesuai.
- Jangan mengekspos file pelanggan yang belum diterbitkan.

## 11. Edge Function

Edge Function yang sudah dibuat:

`create-customer-form`

Fungsinya membuat token formulir pelanggan dengan karakteristik:
- Memerlukan sesi admin yang valid.
- Memeriksa keanggotaan admin melalui `admin_profiles`.
- Memeriksa keberadaan pesanan.
- Membuat token acak.
- Menyimpan hash token, bukan token mentah.
- Masa berlaku token saat ini tujuh hari.

Function sudah berhasil di-deploy, tetapi belum diuji melalui alur aplikasi.

Jangan mengubah secret, konfigurasi autentikasi, atau implementasi keamanan tanpa memeriksa kode aktual.

Service role key hanya boleh digunakan di lingkungan server yang aman.

## 12. Keamanan

Keamanan data pelanggan merupakan prioritas.

Wajib:
- Validasi input di frontend dan backend.
- Periksa otorisasi di server untuk setiap operasi sensitif.
- Jangan mengandalkan proteksi route frontend sebagai satu-satunya pengaman.
- Pertahankan RLS.
- Jangan mengekspos data pribadi pelanggan.
- Jangan mengembalikan informasi sensitif dalam pesan error.
- Jangan menyimpan token mentah jika hash sudah cukup.
- Jangan membuat endpoint publik yang bisa mengakses seluruh data pesanan.
- Jangan menganggap CORS sebagai pengganti autentikasi dan otorisasi.

Jika mengubah CORS, gunakan origin yang sesuai dengan lingkungan pengembangan atau produksi.

Jangan menonaktifkan JWT verification atau RLS untuk mempermudah pengembangan tanpa persetujuan dan analisis keamanan.

## 13. Git dan Checkpoint

Git digunakan untuk menjaga riwayat perubahan.

Sebelum pekerjaan yang cukup besar:
1. Periksa `git status`.
2. Pastikan perubahan sebelumnya sudah dipahami.
3. Jangan menghapus perubahan pengguna yang belum di-commit.

Setelah pekerjaan selesai:
1. Periksa `git diff`.
2. Jalankan typecheck.
3. Jalankan build jika relevan.
4. Laporkan semua perubahan.
5. Sarankan pesan commit yang sesuai.

Jangan melakukan commit, push, reset, rebase, atau menghapus branch tanpa instruksi pengguna.

Jangan pernah menggunakan `git reset --hard` atau `git clean -fd` tanpa persetujuan eksplisit.

## 14. Standar Pengujian

Untuk aplikasi web utama:

Typecheck:
`pnpm --filter @temu-janji/web-utama typecheck`

Periksa juga build menggunakan script yang tersedia pada `package.json`.

Jangan menyatakan pekerjaan berhasil jika pemeriksaan belum benar-benar dijalankan.

Jika pengujian gagal:
- Tampilkan ringkasan error.
- Identifikasi file terkait.
- Perbaiki error yang disebabkan perubahan sendiri.
- Jalankan ulang pemeriksaan.

Jangan menyembunyikan error dengan menghapus pemeriksaan TypeScript atau menonaktifkan aturan lint.

## 15. Format Laporan Pekerjaan

Setelah setiap tugas, laporkan:

### Pekerjaan
Apa yang berhasil dikerjakan.

### File
Daftar file yang dibuat, diubah, atau dihapus.

### Pengujian
Perintah yang dijalankan dan hasil aktual.

### Keamanan
Dampak terhadap autentikasi, RLS, Storage, atau data pelanggan.

### Catatan
Masalah yang belum selesai, keterbatasan, atau keputusan yang memerlukan persetujuan pemilik.

Jangan hanya menulis "selesai" tanpa bukti pengujian.

## 16. Prinsip Utama

Prioritas proyek:

1. Keamanan data pelanggan.
2. Stabilitas fitur yang sudah selesai.
3. Konsistensi desain Temu Janji Studio.
4. Kemudahan pemeliharaan kode.
5. Pengembangan bertahap dan teruji.

Jangan mengejar kecepatan dengan mengorbankan keamanan atau merusak fitur yang sudah berjalan.

Jika ragu, periksa dahulu dan jelaskan sebelum mengubah.
