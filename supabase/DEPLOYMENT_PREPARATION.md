# Persiapan Deployment Backend Customer Form — Temu Janji Studio

Dokumen ini merupakan panduan lokal persiapan deployment untuk Edge Function `customer-form` dan SQL migration `20261213_0001_submit_customer_form_rpc.sql`.

> **Status saat ini:** Seluruh file pada folder `supabase/` masih berstatus **draft lokal**. SQL migration belum dijalankan ke database Supabase dan Edge Function `customer-form` belum di-deploy.

---

## 1. Mengapa `customer-form` Menggunakan `verify_jwt = false`

Pada `supabase/config.toml`, fungsi `customer-form` dikonfigurasi dengan:

```toml
[functions.customer-form]
verify_jwt = false
```

Alasan teknisnya:
- Pelanggan mengisi formulir melalui tautan pribadi tanpa memiliki akun atau sesi login Supabase Auth (sehingga browser pelanggan tidak membawa user JWT).
- Fungsi produksi **`create-customer-form`** tetap memakai `verify_jwt = true` karena hanya boleh diakses oleh admin yang sudah login ke Dashboard Studio.
- Meskipun `verify_jwt = false` pada gateway untuk `customer-form`, **validasi keamanan tetap dilakukan secara ketat di dalam Edge Function dan PostgreSQL RPC**:
  1. Edge Function memvalidasi format token acak 64 karakter heksadesimal, menghitung SHA-256 hash-nya, lalu mencocokkannya dengan tabel `public.form_tokens` melalui `validateTokenAndOrder`.
  2. Untuk seluruh operasi tulis (`upload-gallery`, `delete-gallery`, `submit`), PostgreSQL RPC mengunci baris `public.form_tokens` (`SELECT ... FOR UPDATE`) dan `public.orders` (`FOR UPDATE`), lalu memverifikasi ulang `revoked_at`, `used_at`, `expires_at`, kecocokan `order_id`, serta status pesanan (`cancelled` dan `published` ditolak).

---

## 2. Perbedaan `.env.local` Frontend vs Secrets Edge Function

Jangan mencampurkan konfigurasi frontend dan server:

| Jenis Konfigurasi | Lokasi | Kegunaan | Aturan Keamanan |
|---|---|---|---|
| **Environment Frontend** | `apps/web-utama/.env.local` | Menyimpan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (publishable key) untuk browser React/Vite. | Masuk `.gitignore` dan tidak boleh berisi service-role key, password, maupun secret server. |
| **Secrets Edge Function** | Supabase Dashboard / Secrets CLI | Menyimpan konfigurasi sisi server untuk Edge Functions (termasuk `ALLOWED_ORIGIN` dan kredensial server yang dikelola Supabase). | Dikelola langsung di Supabase Project, tidak pernah ditulis ke kode frontend maupun dokumen ini. |

> Jangan pernah menuliskan service-role key, database password, access token, atau nilai secret apa pun ke dalam dokumentasi maupun repository Git.

---

## 3. Konfigurasi `ALLOWED_ORIGIN`

Implementasi CORS pada `supabase/functions/customer-form/index.ts` (`parseAllowedOrigins` dan `resolveAllowedOrigins`) menerapkan kebijakan **fail-closed**:

- Jika environment/secret `ALLOWED_ORIGIN` **belum disetel** di Supabase Cloud (URL non-localhost), `resolveAllowedOrigins` mengembalikan daftar origin kosong. Akibatnya, seluruh permintaan browser (`OPTIONS` maupun `POST`) akan **ditolak dengan HTTP `403`**.
- Pengaturan `DEFAULT_DEV_ORIGINS` (`http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173`, `http://127.0.0.1:4173`) **hanya aktif otomatis** apabila fungsi berjalan pada runtime Supabase lokal (`localhost`/`127.0.0.1`), bukan pada Supabase Cloud.
- Karena itu, `ALLOWED_ORIGIN` **wajib disetel secara eksplisit** sebagai secret Edge Function sebelum menguji formulir pelanggan dari browser ke Supabase Cloud.

### Format Penulisan Nilai `ALLOWED_ORIGIN`

1. Sertakan protokol (`http://` atau `https://`), hostname, dan nomor port jika menggunakan port non-standar.
2. Jangan menambahkan path di belakang origin (cukup `https://<domain>`, tanpa `/form`). Edge Function juga menormalisasi setiap entri melalui `new URL(...).origin` dan mengabaikan entri yang tidak valid.
3. Jika mendukung lebih dari satu origin, pisahkan dengan tanda koma (`,`), spasi di sekitar koma akan di-trim otomatis.

Contoh format berdasarkan lingkungan:

- **Development (pengujian frontend lokal ke Supabase Cloud):**
  ```text
  http://localhost:5173,http://127.0.0.1:5173
  ```
- **Preview / Staging (jika memakai URL preview sementara):**
  ```text
  https://<url-preview-resmi-anda>
  ```
  *(Hapus origin preview dari `ALLOWED_ORIGIN` produksi setelah pengujian selesai bila tidak lagi dipakai.)*
- **Production (ketika domain resmi sudah tersedia):**
  ```text
  https://<domain-produksi-resmi-anda>
  ```
  *(Jika perlu mendukung `www` dan non-`www`, daftarkan keduanya dipisahkan koma, tanpa origin `localhost`.)*

---

## 4. Checklist Persiapan Deployment (Belum Dieksekusi)

Checklist berikut hanya dokumentasi persiapan. **Belum ada satu pun langkah di bawah ini yang dijalankan:**

- [ ] **Review SQL migration:** Periksa ulang `supabase/migrations/20261213_0001_submit_customer_form_rpc.sql` (`submit_customer_form`, `add_customer_gallery_photo`, `delete_customer_gallery_photo`, `SECURITY INVOKER`, `SET search_path = ''`, serta hak `REVOKE`/`GRANT` hanya ke `service_role`).
- [ ] **Verifikasi environment & secrets existing:** Pastikan daftar secret pada project Supabase sudah lengkap (tanpa mencetak atau menyalin nilai rahasianya) dan `create-customer-form` tetap utuh.
- [ ] **Konfigurasi `ALLOWED_ORIGIN`:** Tetapkan secret `ALLOWED_ORIGIN` pada Supabase Edge Function sesuai lingkungan pengujian atau domain resmi yang disetujui.
- [ ] **Uji migration di lingkungan aman:** Jalankan dan uji `20261213_0001_submit_customer_form_rpc.sql` pada lingkungan uji/non-produksi terlebih dahulu untuk memastikan sintaks PL/pgSQL dan kecocokan dengan constraint tabel aktual.
- [ ] **Uji Edge Function `customer-form`:** Uji deployment `customer-form` dengan flag/konfigurasi `verify_jwt = false` serta verifikasi header CORS preflight `OPTIONS` dan `POST`.
- [ ] **Uji seluruh alur fungsional:**
  - [ ] Token valid (`inspect`) memuat data dengan aman.
  - [ ] Upload foto galeri (`upload-gallery`), batas maksimal 12 foto (`gallery_limit_reached`), dan batas ukuran 5 MB (`payload_too_large` / `validation_error`).
  - [ ] Hapus foto galeri (`delete-gallery`), termasuk penanganan ketika metadata terhapus tetapi Storage gagal (`metadata_deleted: true`).
  - [ ] Kirim formulir (`submit`) berjalan atomik dan menandai `used_at`.
  - [ ] Penolakan token setelah dicabut (`revoked`), setelah dipakai (`used`), setelah kedaluwarsa (`expired`), dan saat pesanan `cancelled`/`published` (`order_unavailable`).
- [ ] **Pemeriksaan RLS & Storage privat:** Pastikan RLS tetap aktif pada seluruh tabel (`orders`, `form_tokens`, `couples`, `events`, `invitation_content`, `galleries`, dan lainnya), policy admin tidak berubah, serta bucket `wedding-galleries` tetap bersifat **private**.
- [ ] **Persetujuan pemilik proyek:** Dapatkan konfirmasi eksplisit dari pemilik proyek sebelum menjalankan SQL migration maupun melakukan deployment produksi.
