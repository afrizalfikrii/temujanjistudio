-- Tabel token Portal Khusus Mempelai (/kelola/:token)
-- Terpisah dari form_tokens agar akses pantau RSVP & moderasi ucapan
-- dapat dipakai berulang selama masa acara tanpa membuka akses edit profil/foto.

CREATE TABLE IF NOT EXISTS public.couple_portal_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  last_accessed_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS couple_portal_tokens_order_id_idx
  ON public.couple_portal_tokens (order_id);

ALTER TABLE public.couple_portal_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can manage couple portal tokens" ON public.couple_portal_tokens;

CREATE POLICY "Admin can manage couple portal tokens"
  ON public.couple_portal_tokens
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_profiles
      WHERE admin_profiles.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admin_profiles
      WHERE admin_profiles.user_id = (SELECT auth.uid())
    )
  );
