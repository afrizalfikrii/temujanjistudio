-- ============================================================================
-- DRAFT LOKAL — BELUM DIJALANKAN KE SUPABASE PRODUKSI
-- Tujuan: Menambahkan RPC atomik untuk submit formulir pelanggan & upload galeri
-- Catatan keamanan:
--   1. Tidak mengubah tabel, kolom, constraint, atau RLS policy yang sudah ada.
--   2. Menggunakan SECURITY INVOKER + search_path = '' karena dipanggil oleh
--      Edge Function dengan role service_role.
--   3. Hak EXECUTE dicabut dari PUBLIC, anon, dan authenticated, lalu hanya
--      diberikan kepada service_role.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.submit_customer_form(
  p_token_hash text,
  p_expected_order_id uuid,
  p_couple jsonb,
  p_events jsonb,
  p_invitation_content jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_token public.form_tokens%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_claimed_id uuid;
  v_event_count integer;
  v_now timestamptz := clock_timestamp();
  v_bride_full text;
  v_groom_full text;
  v_ev jsonb;
  v_ev_index integer := 0;
  v_ev_type text;
  v_ev_date_raw text;
  v_ev_date date;
  v_start_raw text;
  v_start_time time without time zone;
  v_end_raw text;
  v_end_time time without time zone;
  v_tz_raw text;
  v_tz_valid boolean;
  v_maps_raw text;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak valid.'
    );
  END IF;

  IF p_expected_order_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Pesanan target tidak valid.'
    );
  END IF;

  IF p_couple IS NULL OR jsonb_typeof(p_couple) <> 'object'
     OR p_events IS NULL OR jsonb_typeof(p_events) <> 'array'
     OR p_invitation_content IS NULL OR jsonb_typeof(p_invitation_content) <> 'object' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Struktur payload formulir tidak valid.'
    );
  END IF;

  v_event_count := jsonb_array_length(p_events);
  IF v_event_count < 1 OR v_event_count > 6 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Minimal 1 acara dan maksimal 6 acara yang diperbolehkan.'
    );
  END IF;

  -- Validasi ketat setiap elemen p_events sebelum casting atau mengunci transaksi
  FOR v_ev IN SELECT elem FROM jsonb_array_elements(p_events) AS t(elem) LOOP
    v_ev_index := v_ev_index + 1;

    IF v_ev IS NULL OR jsonb_typeof(v_ev) <> 'object' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Struktur acara ke-' || v_ev_index || ' harus berupa objek JSON.'
      );
    END IF;

    IF jsonb_typeof(v_ev -> 'event_type') <> 'string' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Jenis acara ke-' || v_ev_index || ' wajib berupa teks.'
      );
    END IF;

    v_ev_type := v_ev ->> 'event_type';
    IF v_ev_type NOT IN ('akad', 'resepsi', 'ngunduh_mantu', 'other') THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Jenis acara ke-' || v_ev_index || ' tidak valid.'
      );
    END IF;

    IF jsonb_typeof(v_ev -> 'event_date') <> 'string' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Tanggal acara ke-' || v_ev_index || ' wajib diisi dengan format YYYY-MM-DD.'
      );
    END IF;

    v_ev_date_raw := btrim(v_ev ->> 'event_date');
    IF v_ev_date_raw !~ '^\d{4}-\d{2}-\d{2}$' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Tanggal acara ke-' || v_ev_index || ' harus berformat YYYY-MM-DD yang valid.'
      );
    END IF;

    BEGIN
      v_ev_date := v_ev_date_raw::date;
    EXCEPTION
      WHEN data_exception THEN
        RETURN jsonb_build_object(
          'ok', false,
          'code', 'validation_error',
          'error', 'Tanggal acara ke-' || v_ev_index || ' bukan tanggal kalender yang valid.'
        );
    END;

    IF (v_ev ? 'start_time') AND jsonb_typeof(v_ev -> 'start_time') NOT IN ('null', 'string') THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Jam mulai acara ke-' || v_ev_index || ' harus berupa teks.'
      );
    END IF;
    v_start_raw := NULLIF(btrim(COALESCE(v_ev ->> 'start_time', '')), '');
    v_start_time := NULL;
    IF v_start_raw IS NOT NULL THEN
      IF v_start_raw !~ '^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$' THEN
        RETURN jsonb_build_object(
          'ok', false,
          'code', 'validation_error',
          'error', 'Format jam mulai acara ke-' || v_ev_index || ' harus HH:MM atau HH:MM:SS.'
        );
      END IF;
      BEGIN
        v_start_time := v_start_raw::time without time zone;
      EXCEPTION
        WHEN data_exception THEN
          RETURN jsonb_build_object(
            'ok', false,
            'code', 'validation_error',
            'error', 'Jam mulai acara ke-' || v_ev_index || ' tidak valid.'
          );
      END;
    END IF;

    IF (v_ev ? 'end_time') AND jsonb_typeof(v_ev -> 'end_time') NOT IN ('null', 'string') THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Jam selesai acara ke-' || v_ev_index || ' harus berupa teks.'
      );
    END IF;
    v_end_raw := NULLIF(btrim(COALESCE(v_ev ->> 'end_time', '')), '');
    v_end_time := NULL;
    IF v_end_raw IS NOT NULL THEN
      IF v_end_raw !~ '^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$' THEN
        RETURN jsonb_build_object(
          'ok', false,
          'code', 'validation_error',
          'error', 'Format jam selesai acara ke-' || v_ev_index || ' harus HH:MM atau HH:MM:SS.'
        );
      END IF;
      BEGIN
        v_end_time := v_end_raw::time without time zone;
      EXCEPTION
        WHEN data_exception THEN
          RETURN jsonb_build_object(
            'ok', false,
            'code', 'validation_error',
            'error', 'Jam selesai acara ke-' || v_ev_index || ' tidak valid.'
          );
      END;
    END IF;

    IF v_start_time IS NOT NULL AND v_end_time IS NOT NULL AND v_end_time <= v_start_time THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Jam selesai acara ke-' || v_ev_index || ' harus lebih akhir daripada jam mulai.'
      );
    END IF;

    IF (v_ev ? 'timezone') AND jsonb_typeof(v_ev -> 'timezone') NOT IN ('null', 'string') THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Zona waktu acara ke-' || v_ev_index || ' harus berupa teks.'
      );
    END IF;
    IF (v_ev ? 'timezone') AND jsonb_typeof(v_ev -> 'timezone') = 'string' AND btrim(v_ev ->> 'timezone') = '' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Zona waktu acara ke-' || v_ev_index || ' tidak boleh kosong.'
      );
    END IF;
    v_tz_raw := COALESCE(NULLIF(btrim(COALESCE(v_ev ->> 'timezone', '')), ''), 'Asia/Jakarta');
    IF char_length(v_tz_raw) > 64 THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Zona waktu acara ke-' || v_ev_index || ' maksimal 64 karakter.'
      );
    END IF;
    SELECT EXISTS (
      SELECT 1
      FROM pg_catalog.pg_timezone_names
      WHERE name = v_tz_raw
    ) INTO v_tz_valid;
    IF NOT v_tz_valid THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Zona waktu acara ke-' || v_ev_index || ' tidak valid.'
      );
    END IF;

    IF (v_ev ? 'maps_url') AND jsonb_typeof(v_ev -> 'maps_url') NOT IN ('null', 'string') THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Tautan Google Maps acara ke-' || v_ev_index || ' harus berupa teks.'
      );
    END IF;
    v_maps_raw := NULLIF(btrim(COALESCE(v_ev ->> 'maps_url', '')), '');
    IF v_maps_raw IS NOT NULL THEN
      IF char_length(v_maps_raw) > 500
         OR v_maps_raw ~ '[\s]'
         OR v_maps_raw !~* '^https?://[^/\s?#]+' THEN
        RETURN jsonb_build_object(
          'ok', false,
          'code', 'validation_error',
          'error', 'Tautan Google Maps acara ke-' || v_ev_index || ' harus URL http:// atau https:// yang valid.'
        );
      END IF;
    END IF;

    IF ((v_ev ? 'event_name') AND jsonb_typeof(v_ev -> 'event_name') NOT IN ('null', 'string'))
       OR ((v_ev ? 'venue_name') AND jsonb_typeof(v_ev -> 'venue_name') NOT IN ('null', 'string'))
       OR ((v_ev ? 'full_address') AND jsonb_typeof(v_ev -> 'full_address') NOT IN ('null', 'string'))
       OR ((v_ev ? 'additional_info') AND jsonb_typeof(v_ev -> 'additional_info') NOT IN ('null', 'string')) THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'validation_error',
        'error', 'Field teks acara ke-' || v_ev_index || ' harus berupa teks.'
      );
    END IF;
  END LOOP;

  v_bride_full := NULLIF(btrim(COALESCE(p_couple ->> 'bride_full_name', '')), '');
  v_groom_full := NULLIF(btrim(COALESCE(p_couple ->> 'groom_full_name', '')), '');
  IF v_bride_full IS NULL OR char_length(v_bride_full) < 2
     OR v_groom_full IS NULL OR char_length(v_groom_full) < 2 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Nama lengkap kedua mempelai wajib diisi.'
    );
  END IF;

  -- Kunci baris token untuk mencegah klaim ganda secara bersamaan (race condition)
  SELECT *
  INTO v_token
  FROM public.form_tokens
  WHERE token_hash = lower(p_token_hash)
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak ditemukan atau tidak valid.'
    );
  END IF;

  IF v_token.order_id <> p_expected_order_id THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Token tidak sesuai dengan pesanan terkait.'
    );
  END IF;

  IF v_token.revoked_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'revoked_token',
      'error', 'Tautan formulir telah dicabut oleh admin.'
    );
  END IF;

  IF v_token.used_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'used_token',
      'error', 'Formulir ini sudah pernah dikirimkan.'
    );
  END IF;

  IF v_token.expires_at <= v_now THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'expired_token',
      'error', 'Tautan formulir telah kedaluwarsa.'
    );
  END IF;

  -- Kunci baris order dan pastikan status masih memenuhi alur bisnis
  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = v_token.order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.order_status IN ('cancelled', 'published') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'order_unavailable',
      'error', 'Pesanan sudah dibatalkan atau sudah diterbitkan sehingga formulir tidak dapat dikirim.'
    );
  END IF;

  -- Klaim token single-use di dalam transaksi yang sama
  UPDATE public.form_tokens
  SET used_at = v_now
  WHERE id = v_token.id
    AND used_at IS NULL
    AND revoked_at IS NULL
    AND expires_at > v_now
  RETURNING id INTO v_claimed_id;

  IF v_claimed_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'used_token',
      'error', 'Formulir tidak lagi berlaku atau sudah digunakan.'
    );
  END IF;

  -- 1. Upsert data pasangan (1:1 per order_id)
  INSERT INTO public.couples (
    order_id,
    bride_full_name,
    bride_nickname,
    bride_father_name,
    bride_mother_name,
    groom_full_name,
    groom_nickname,
    groom_father_name,
    groom_mother_name,
    story
  )
  VALUES (
    v_token.order_id,
    v_bride_full,
    NULLIF(btrim(COALESCE(p_couple ->> 'bride_nickname', '')), ''),
    NULLIF(btrim(COALESCE(p_couple ->> 'bride_father_name', '')), ''),
    NULLIF(btrim(COALESCE(p_couple ->> 'bride_mother_name', '')), ''),
    v_groom_full,
    NULLIF(btrim(COALESCE(p_couple ->> 'groom_nickname', '')), ''),
    NULLIF(btrim(COALESCE(p_couple ->> 'groom_father_name', '')), ''),
    NULLIF(btrim(COALESCE(p_couple ->> 'groom_mother_name', '')), ''),
    NULLIF(btrim(COALESCE(p_couple ->> 'story', '')), '')
  )
  ON CONFLICT (order_id) DO UPDATE SET
    bride_full_name = EXCLUDED.bride_full_name,
    bride_nickname = EXCLUDED.bride_nickname,
    bride_father_name = EXCLUDED.bride_father_name,
    bride_mother_name = EXCLUDED.bride_mother_name,
    groom_full_name = EXCLUDED.groom_full_name,
    groom_nickname = EXCLUDED.groom_nickname,
    groom_father_name = EXCLUDED.groom_father_name,
    groom_mother_name = EXCLUDED.groom_mother_name,
    story = EXCLUDED.story;

  -- 2. Ganti seluruh rangkaian acara milik order ini secara atomik.
  --    Customer Form mengirim keseluruhan daftar acara aktif secara penuh saat submit.
  --    Catatan operasional: formulir pelanggan tidak ditujukan untuk revisi apabila
  --    admin sudah membuat lebih dari satu acara dengan event_type yang sama;
  --    revisi seperti itu harus dilakukan melalui modul Admin Customers.
  DELETE FROM public.events
  WHERE order_id = v_token.order_id;

  INSERT INTO public.events (
    order_id,
    event_type,
    event_name,
    event_date,
    start_time,
    end_time,
    timezone,
    venue_name,
    full_address,
    maps_url,
    additional_info
  )
  SELECT
    v_token.order_id,
    x.event_type,
    NULLIF(btrim(COALESCE(x.event_name, '')), ''),
    x.event_date::date,
    NULLIF(btrim(COALESCE(x.start_time, '')), '')::time without time zone,
    NULLIF(btrim(COALESCE(x.end_time, '')), '')::time without time zone,
    COALESCE(NULLIF(btrim(COALESCE(x.timezone, '')), ''), 'Asia/Jakarta'),
    NULLIF(btrim(COALESCE(x.venue_name, '')), ''),
    NULLIF(btrim(COALESCE(x.full_address, '')), ''),
    NULLIF(btrim(COALESCE(x.maps_url, '')), ''),
    NULLIF(btrim(COALESCE(x.additional_info, '')), '')
  FROM jsonb_to_recordset(p_events) AS x(
    event_type text,
    event_name text,
    event_date text,
    start_time text,
    end_time text,
    timezone text,
    venue_name text,
    full_address text,
    maps_url text,
    additional_info text
  );

  -- 3. Upsert invitation_content sambil mempertahankan content & theme_settings JSONB yang ada
  INSERT INTO public.invitation_content (
    order_id,
    opening_text,
    quote_text,
    closing_text,
    content,
    theme_settings
  )
  VALUES (
    v_token.order_id,
    NULLIF(btrim(COALESCE(p_invitation_content ->> 'opening_text', '')), ''),
    NULLIF(btrim(COALESCE(p_invitation_content ->> 'quote_text', '')), ''),
    NULLIF(btrim(COALESCE(p_invitation_content ->> 'closing_text', '')), ''),
    '{}'::jsonb,
    '{}'::jsonb
  )
  ON CONFLICT (order_id) DO UPDATE SET
    opening_text = EXCLUDED.opening_text,
    quote_text = EXCLUDED.quote_text,
    closing_text = EXCLUDED.closing_text;

  -- 4. Perbarui status pesanan menjadi data_review untuk semua status yang diizinkan
  --    (termasuk revisi ketika status in_progress) agar masuk antrean pemeriksaan admin.
  UPDATE public.orders
  SET order_status = 'data_review'
  WHERE id = v_token.order_id
    AND order_status NOT IN ('cancelled', 'published');

  RETURN jsonb_build_object(
    'ok', true,
    'order_id', v_token.order_id,
    'used_at', v_now
  );
END;
$$;

-- ============================================================================
-- Helper atomik untuk batas maksimal 12 foto galeri dan konsistensi is_cover
-- ============================================================================
CREATE OR REPLACE FUNCTION public.add_customer_gallery_photo(
  p_token_hash text,
  p_expected_order_id uuid,
  p_storage_path text,
  p_caption text,
  p_alt_text text,
  p_display_order integer,
  p_is_cover boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_token public.form_tokens%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_now timestamptz := clock_timestamp();
  v_expected_path_regex text;
  v_current_count integer;
  v_max_count constant integer := 12;
  v_inserted public.galleries%ROWTYPE;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak valid.'
    );
  END IF;

  IF p_expected_order_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Pesanan target tidak valid.'
    );
  END IF;

  -- Validasi ketat p_storage_path: wajib milik p_expected_order_id dan bebas traversal
  v_expected_path_regex :=
    '^orders/' || lower(p_expected_order_id::text) ||
    '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$';

  IF p_storage_path IS NULL
     OR btrim(p_storage_path) = ''
     OR strpos(p_storage_path, '..') > 0
     OR strpos(p_storage_path, '\') > 0
     OR p_storage_path !~ v_expected_path_regex THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Path penyimpanan foto tidak valid untuk pesanan ini.'
    );
  END IF;

  -- Urutan penguncian sama persis dengan submit_customer_form:
  -- 1) form_tokens (FOR UPDATE), lalu 2) orders (FOR UPDATE)
  SELECT *
  INTO v_token
  FROM public.form_tokens
  WHERE token_hash = lower(p_token_hash)
  FOR UPDATE;

  IF NOT FOUND OR v_token.order_id <> p_expected_order_id THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak ditemukan atau tidak valid.'
    );
  END IF;

  IF v_token.revoked_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'revoked_token',
      'error', 'Tautan formulir telah dicabut oleh admin.'
    );
  END IF;

  IF v_token.used_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'used_token',
      'error', 'Formulir ini sudah pernah dikirimkan.'
    );
  END IF;

  IF v_token.expires_at <= v_now THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'expired_token',
      'error', 'Tautan formulir telah kedaluwarsa.'
    );
  END IF;

  -- Kunci baris orders untuk menserialisasi upload bersamaan pada order yang sama
  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = v_token.order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.order_status IN ('cancelled', 'published') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'order_unavailable',
      'error', 'Pesanan sudah tidak tersedia untuk unggah foto.'
    );
  END IF;

  SELECT count(*)::integer
  INTO v_current_count
  FROM public.galleries
  WHERE order_id = v_token.order_id;

  IF v_current_count >= v_max_count THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'gallery_limit_reached',
      'error', 'Batas maksimal 12 foto per pesanan telah tercapai.',
      'current_count', v_current_count,
      'max_count', v_max_count
    );
  END IF;

  -- Nonaktifkan cover lama sebelum INSERT foto cover baru dalam transaksi yang sama;
  -- baris orders sudah dikunci FOR UPDATE dan perubahan otomatis rollback jika INSERT gagal.
  IF COALESCE(p_is_cover, false) THEN
    UPDATE public.galleries
    SET is_cover = false
    WHERE order_id = v_token.order_id
      AND is_cover = true;
  END IF;

  INSERT INTO public.galleries (
    order_id,
    storage_path,
    caption,
    alt_text,
    display_order,
    is_cover
  )
  VALUES (
    v_token.order_id,
    p_storage_path,
    NULLIF(btrim(COALESCE(p_caption, '')), ''),
    NULLIF(btrim(COALESCE(p_alt_text, '')), ''),
    GREATEST(0, COALESCE(p_display_order, 0)),
    COALESCE(p_is_cover, false)
  )
  RETURNING * INTO v_inserted;

  RETURN jsonb_build_object(
    'ok', true,
    'photo', to_jsonb(v_inserted),
    'current_count', v_current_count + 1,
    'max_count', v_max_count
  );
END;
$$;

-- ============================================================================
-- Helper atomik untuk hapus foto galeri dengan penguncian token dan order
-- ============================================================================
CREATE OR REPLACE FUNCTION public.delete_customer_gallery_photo(
  p_token_hash text,
  p_expected_order_id uuid,
  p_gallery_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_token public.form_tokens%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_now timestamptz := clock_timestamp();
  v_deleted public.galleries%ROWTYPE;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak valid.'
    );
  END IF;

  IF p_expected_order_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Pesanan target tidak valid.'
    );
  END IF;

  IF p_gallery_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'ID foto galeri tidak valid.'
    );
  END IF;

  -- Urutan penguncian konsisten dengan submit_customer_form & add_customer_gallery_photo:
  -- 1) form_tokens (FOR UPDATE), lalu 2) orders (FOR UPDATE)
  SELECT *
  INTO v_token
  FROM public.form_tokens
  WHERE token_hash = lower(p_token_hash)
  FOR UPDATE;

  IF NOT FOUND OR v_token.order_id <> p_expected_order_id THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak ditemukan atau tidak valid.'
    );
  END IF;

  IF v_token.revoked_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'revoked_token',
      'error', 'Tautan formulir telah dicabut oleh admin.'
    );
  END IF;

  IF v_token.used_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'used_token',
      'error', 'Formulir ini sudah pernah dikirimkan.'
    );
  END IF;

  IF v_token.expires_at <= v_now THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'expired_token',
      'error', 'Tautan formulir telah kedaluwarsa.'
    );
  END IF;

  -- Kunci baris orders untuk menserialisasi mutasi galeri pada order yang sama
  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = v_token.order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.order_status IN ('cancelled', 'published') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'order_unavailable',
      'error', 'Pesanan sudah tidak tersedia untuk menghapus foto.'
    );
  END IF;

  -- Hapus hanya baris foto yang benar-benar milik order yang terikat pada token
  DELETE FROM public.galleries
  WHERE id = p_gallery_id
    AND order_id = v_token.order_id
  RETURNING * INTO v_deleted;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'gallery_not_found',
      'error', 'Foto tidak ditemukan pada pesanan ini.'
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'deleted_gallery_id', v_deleted.id,
    'storage_path', v_deleted.storage_path
  );
END;
$$;

-- Pembatasan hak eksekusi ketat: hanya service_role
REVOKE ALL ON FUNCTION public.submit_customer_form(text, uuid, jsonb, jsonb, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_customer_form(text, uuid, jsonb, jsonb, jsonb)
  TO service_role;

REVOKE ALL ON FUNCTION public.add_customer_gallery_photo(text, uuid, text, text, text, integer, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_customer_gallery_photo(text, uuid, text, text, text, integer, boolean)
  TO service_role;

REVOKE ALL ON FUNCTION public.delete_customer_gallery_photo(text, uuid, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_customer_gallery_photo(text, uuid, uuid)
  TO service_role;
