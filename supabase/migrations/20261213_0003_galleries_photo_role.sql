-- Menambahkan kolom photo_role eksplisit pada public.galleries
-- agar pelanggan dan admin dapat memilih langsung penempatan tiap foto
-- (hero, bride, groom, story, closing, gallery).

ALTER TABLE public.galleries
  ADD COLUMN IF NOT EXISTS photo_role text NOT NULL DEFAULT 'gallery';

ALTER TABLE public.galleries
  DROP CONSTRAINT IF EXISTS galleries_photo_role_check;

ALTER TABLE public.galleries
  ADD CONSTRAINT galleries_photo_role_check
  CHECK (photo_role IN ('hero', 'bride', 'groom', 'story', 'closing', 'gallery'));

CREATE OR REPLACE FUNCTION public.add_customer_gallery_photo(
  p_token_hash text,
  p_expected_order_id uuid,
  p_storage_path text,
  p_caption text,
  p_alt_text text,
  p_display_order integer,
  p_is_cover boolean,
  p_photo_role text DEFAULT 'gallery'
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
  v_role text := COALESCE(NULLIF(btrim(p_photo_role), ''), 'gallery');
  v_is_cover boolean := COALESCE(p_is_cover, false);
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

  IF v_role NOT IN ('hero', 'bride', 'groom', 'story', 'closing', 'gallery') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Peran lokasi foto tidak valid.'
    );
  END IF;

  IF v_role = 'hero' THEN
    v_is_cover := true;
  END IF;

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

  IF v_is_cover THEN
    UPDATE public.galleries
    SET is_cover = false
    WHERE order_id = v_token.order_id
      AND is_cover = true;
  END IF;

  -- Satu foto per peran khusus (hero/bride/groom/story/closing) per pesanan
  IF v_role <> 'gallery' THEN
    UPDATE public.galleries
    SET photo_role = 'gallery'
    WHERE order_id = v_token.order_id
      AND photo_role = v_role;
  END IF;

  INSERT INTO public.galleries (
    order_id,
    storage_path,
    caption,
    alt_text,
    display_order,
    is_cover,
    photo_role
  )
  VALUES (
    v_token.order_id,
    p_storage_path,
    NULLIF(btrim(COALESCE(p_caption, '')), ''),
    NULLIF(btrim(COALESCE(p_alt_text, '')), ''),
    GREATEST(0, COALESCE(p_display_order, 0)),
    v_is_cover,
    v_role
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

CREATE OR REPLACE FUNCTION public.update_customer_gallery_photo_role(
  p_token_hash text,
  p_expected_order_id uuid,
  p_gallery_id uuid,
  p_photo_role text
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
  v_role text := COALESCE(NULLIF(btrim(p_photo_role), ''), 'gallery');
  v_updated public.galleries%ROWTYPE;
BEGIN
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'invalid_token',
      'error', 'Tautan formulir tidak valid.'
    );
  END IF;

  IF p_expected_order_id IS NULL OR p_gallery_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Parameter foto tidak valid.'
    );
  END IF;

  IF v_role NOT IN ('hero', 'bride', 'groom', 'story', 'closing', 'gallery') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Peran lokasi foto tidak valid.'
    );
  END IF;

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

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = v_token.order_id
  FOR UPDATE;

  IF NOT FOUND OR v_order.order_status IN ('cancelled', 'published') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'order_unavailable',
      'error', 'Pesanan sudah tidak tersedia untuk mengubah foto.'
    );
  END IF;

  IF v_role <> 'gallery' THEN
    UPDATE public.galleries
    SET photo_role = 'gallery'
    WHERE order_id = v_token.order_id
      AND photo_role = v_role
      AND id <> p_gallery_id;
  END IF;

  IF v_role = 'hero' THEN
    UPDATE public.galleries
    SET is_cover = false
    WHERE order_id = v_token.order_id
      AND is_cover = true
      AND id <> p_gallery_id;
  END IF;

  UPDATE public.galleries
  SET
    photo_role = v_role,
    is_cover = CASE WHEN v_role = 'hero' THEN true ELSE is_cover END
  WHERE id = p_gallery_id
    AND order_id = v_token.order_id
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'validation_error',
      'error', 'Foto tidak ditemukan pada pesanan ini.'
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'photo', to_jsonb(v_updated)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.add_customer_gallery_photo(text, uuid, text, text, text, integer, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_customer_gallery_photo(text, uuid, text, text, text, integer, boolean, text) TO service_role;

REVOKE ALL ON FUNCTION public.update_customer_gallery_photo_role(text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_customer_gallery_photo_role(text, uuid, uuid, text) TO service_role;
