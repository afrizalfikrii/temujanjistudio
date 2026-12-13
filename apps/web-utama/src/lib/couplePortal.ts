import { supabase } from "./supabase";
import {
  isValidRawCouplePortalToken,
  type CouplePortalSessionData,
  type CouplePortalTokenSummary,
  type CouplePortalWishItem,
  type GeneratedCouplePortalLink,
} from "../types/couplePortal";
import { isValidUuid } from "../types/order";

const PORTAL_TOKEN_COLUMNS =
  "id, order_id, expires_at, revoked_at, last_accessed_at, created_at";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function listCouplePortalTokensByOrderId(
  orderId: string,
): Promise<CouplePortalTokenSummary[]> {
  if (!isValidUuid(orderId)) return [];

  const { data, error } = await supabase
    .from("couple_portal_tokens")
    .select(PORTAL_TOKEN_COLUMNS)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat riwayat tautan portal mempelai.");
  }

  return (data ?? []) as CouplePortalTokenSummary[];
}

export async function revokeActiveCouplePortalTokens(orderId: string): Promise<void> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { error } = await supabase
    .from("couple_portal_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("order_id", orderId)
    .is("revoked_at", null);

  if (error) {
    throw new Error("Gagal mencabut tautan portal mempelai.");
  }
}

export async function createCouplePortalLink(
  orderId: string,
): Promise<GeneratedCouplePortalLink> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (sessionError || !accessToken) {
    throw new Error("Sesi login admin berakhir. Silakan login kembali.");
  }

  const { data, error } = await supabase.functions.invoke<{
    success?: boolean;
    token?: string;
    expires_at?: string;
    error?: string;
  }>("create-couple-portal-link", {
    body: { order_id: orderId },
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (error || !data?.success || !data.token || !data.expires_at) {
    throw new Error(
      data?.error ??
        "Gagal membuat tautan portal mempelai. Pastikan Edge Function aktif.",
    );
  }

  return {
    token: data.token,
    url: `${window.location.origin}/kelola/${data.token}`,
    expiresAt: data.expires_at,
  };
}

async function callCouplePortal<T>(
  rawToken: string,
  body: Record<string, unknown>,
): Promise<T> {
  if (!isValidRawCouplePortalToken(rawToken)) {
    throw new Error("Tautan portal tidak valid.");
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Konfigurasi Supabase belum tersedia.");
  }

  const response = await fetch(
    `${SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/couple-portal`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "x-portal-token": rawToken.trim(),
      },
      body: JSON.stringify(body),
    },
  );

  const json = (await response.json().catch(() => null)) as
    | ({ ok?: boolean; error?: string } & T)
    | null;

  if (!response.ok || !json?.ok) {
    throw new Error(json?.error ?? "Gagal memproses permintaan portal mempelai.");
  }

  return json;
}

export async function fetchCouplePortalSession(
  rawToken: string,
): Promise<CouplePortalSessionData> {
  return callCouplePortal<CouplePortalSessionData>(rawToken, { action: "session" });
}

export async function setCouplePortalWishApproval(
  rawToken: string,
  wishId: string,
  isApproved: boolean,
): Promise<CouplePortalWishItem> {
  const res = await callCouplePortal<{ wish: CouplePortalWishItem }>(rawToken, {
    action: "set-wish-approval",
    wish_id: wishId,
    is_approved: isApproved,
  });
  return res.wish;
}

export async function deleteCouplePortalWish(
  rawToken: string,
  wishId: string,
): Promise<void> {
  await callCouplePortal<{ deleted_id: string }>(rawToken, {
    action: "delete-wish",
    wish_id: wishId,
  });
}
