import { createClient } from "npm:@supabase/supabase-js@2";

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
] as const;

const CORS_BASE_HEADERS = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-portal-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
} as const;

const SECURITY_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
} as const;

const RAW_TOKEN_REGEX = /^[0-9a-f]{64}$/i;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY_BYTES = 16 * 1024;

function parseAllowedOrigins(rawValue: string | undefined): Set<string> {
  const allowed = new Set<string>();
  if (!rawValue) return allowed;
  for (const part of rawValue.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        allowed.add(parsed.origin);
      }
    } catch {
      // Abaikan origin tidak valid
    }
  }
  return allowed;
}

function isLocalSupabaseEnvironment(projectUrl: string | undefined): boolean {
  if (!projectUrl) return false;
  try {
    const host = new URL(projectUrl).hostname.toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "host.docker.internal"
    );
  } catch {
    return false;
  }
}

function resolveAllowedOrigins(projectUrl: string | undefined): Set<string> {
  const configured = parseAllowedOrigins(Deno.env.get("ALLOWED_ORIGIN"));
  if (configured.size > 0) return configured;
  if (isLocalSupabaseEnvironment(projectUrl)) return new Set(DEFAULT_DEV_ORIGINS);
  return new Set();
}

function evaluateCors(
  req: Request,
  allowedOrigins: Set<string>,
): { allowed: boolean; headers: Record<string, string> } {
  const rawOrigin = req.headers.get("origin");
  if (!rawOrigin) {
    return { allowed: true, headers: { ...CORS_BASE_HEADERS } };
  }

  let normalizedOrigin: string | null = null;
  try {
    const parsed = new URL(rawOrigin);
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.origin === rawOrigin
    ) {
      normalizedOrigin = parsed.origin;
    }
  } catch {
    normalizedOrigin = null;
  }

  if (!normalizedOrigin || !allowedOrigins.has(normalizedOrigin)) {
    return { allowed: false, headers: { ...CORS_BASE_HEADERS } };
  }

  return {
    allowed: true,
    headers: {
      ...CORS_BASE_HEADERS,
      "Access-Control-Allow-Origin": normalizedOrigin,
    },
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, ...SECURITY_HEADERS },
  });
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request): Promise<Response> => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const serviceRoleKey = (
    Deno.env.get("DB_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  )?.trim();

  const cors = evaluateCors(req, resolveAllowedOrigins(supabaseUrl));

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: cors.allowed ? 204 : 403,
      headers: cors.headers,
    });
  }

  if (!cors.allowed) {
    return jsonResponse(
      { ok: false, code: "origin_not_allowed", error: "Origin tidak diizinkan." },
      403,
      cors.headers,
    );
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { ok: false, code: "method_not_allowed", error: "Metode tidak diizinkan." },
      405,
      cors.headers,
    );
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Layanan belum siap." },
      500,
      cors.headers,
    );
  }

  const rawToken = (req.headers.get("x-portal-token") ?? "").trim();
  if (!RAW_TOKEN_REGEX.test(rawToken)) {
    return jsonResponse(
      { ok: false, code: "invalid_token", error: "Tautan portal tidak valid." },
      401,
      cors.headers,
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (!Number.isFinite(contentLength) || contentLength > MAX_BODY_BYTES) {
    return jsonResponse(
      { ok: false, code: "payload_too_large", error: "Ukuran permintaan terlalu besar." },
      413,
      cors.headers,
    );
  }

  let body: Record<string, unknown> = {};
  const rawBytes = new Uint8Array(await req.arrayBuffer());
  if (rawBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse(
      { ok: false, code: "payload_too_large", error: "Ukuran permintaan terlalu besar." },
      413,
      cors.headers,
    );
  }
  if (rawBytes.byteLength > 0) {
    try {
      const parsed = JSON.parse(new TextDecoder().decode(rawBytes));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Invalid");
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "Format JSON tidak valid." },
        400,
        cors.headers,
      );
    }
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const tokenHash = await hashToken(rawToken);
  const { data: tokenRow, error: tokenErr } = await adminClient
    .from("couple_portal_tokens")
    .select("id, order_id, expires_at, revoked_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (tokenErr) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Gagal memverifikasi tautan." },
      500,
      cors.headers,
    );
  }

  if (!tokenRow) {
    return jsonResponse(
      { ok: false, code: "invalid_token", error: "Tautan portal tidak valid." },
      401,
      cors.headers,
    );
  }

  if (tokenRow.revoked_at) {
    return jsonResponse(
      { ok: false, code: "revoked_token", error: "Tautan portal ini sudah dicabut oleh studio." },
      403,
      cors.headers,
    );
  }

  if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
    return jsonResponse(
      { ok: false, code: "expired_token", error: "Masa berlaku tautan portal telah berakhir." },
      403,
      cors.headers,
    );
  }

  const { data: orderRow, error: orderErr } = await adminClient
    .from("orders")
    .select("id, order_code, template_slug, invitation_slug, order_status")
    .eq("id", tokenRow.order_id)
    .maybeSingle();

  if (orderErr || !orderRow) {
    return jsonResponse(
      { ok: false, code: "order_unavailable", error: "Pesanan tidak ditemukan." },
      404,
      cors.headers,
    );
  }

  if (orderRow.order_status === "cancelled") {
    return jsonResponse(
      { ok: false, code: "order_unavailable", error: "Pesanan ini telah dibatalkan." },
      403,
      cors.headers,
    );
  }

  const action = typeof body.action === "string" ? body.action.trim() : "session";

  if (action === "session") {
    await adminClient
      .from("couple_portal_tokens")
      .update({ last_accessed_at: new Date().toISOString() })
      .eq("id", tokenRow.id);

    const [coupleRes, rsvpsRes, wishesRes] = await Promise.all([
      adminClient
        .from("couples")
        .select("bride_full_name, bride_nickname, groom_full_name, groom_nickname")
        .eq("order_id", orderRow.id)
        .maybeSingle(),
      adminClient
        .from("rsvps")
        .select("id, guest_name, attendance, guest_count, created_at")
        .eq("order_id", orderRow.id)
        .order("created_at", { ascending: false }),
      adminClient
        .from("wishes")
        .select("id, guest_name, message, is_approved, created_at")
        .eq("order_id", orderRow.id)
        .order("created_at", { ascending: false }),
    ]);

    if (coupleRes.error || rsvpsRes.error || wishesRes.error) {
      return jsonResponse(
        { ok: false, code: "internal_error", error: "Gagal memuat data tamu." },
        500,
        cors.headers,
      );
    }

    return jsonResponse(
      {
        ok: true,
        order: {
          order_code: orderRow.order_code,
          template_slug: orderRow.template_slug,
          invitation_slug: orderRow.invitation_slug,
          order_status: orderRow.order_status,
        },
        couple: coupleRes.data ?? null,
        rsvps: rsvpsRes.data ?? [],
        wishes: wishesRes.data ?? [],
        expires_at: tokenRow.expires_at,
      },
      200,
      cors.headers,
    );
  }

  if (action === "set-wish-approval") {
    const wishId = typeof body.wish_id === "string" ? body.wish_id.trim() : "";
    const isApproved = body.is_approved;

    if (!UUID_REGEX.test(wishId) || typeof isApproved !== "boolean") {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "Data moderasi ucapan tidak valid." },
        400,
        cors.headers,
      );
    }

    const { data: updatedWish, error: updateErr } = await adminClient
      .from("wishes")
      .update({ is_approved: isApproved })
      .eq("id", wishId)
      .eq("order_id", orderRow.id)
      .select("id, guest_name, message, is_approved, created_at")
      .maybeSingle();

    if (updateErr) {
      return jsonResponse(
        { ok: false, code: "internal_error", error: "Gagal memperbarui status ucapan." },
        500,
        cors.headers,
      );
    }

    if (!updatedWish) {
      return jsonResponse(
        { ok: false, code: "not_found", error: "Ucapan tidak ditemukan pada pesanan ini." },
        404,
        cors.headers,
      );
    }

    return jsonResponse({ ok: true, wish: updatedWish }, 200, cors.headers);
  }

  if (action === "delete-wish") {
    const wishId = typeof body.wish_id === "string" ? body.wish_id.trim() : "";
    if (!UUID_REGEX.test(wishId)) {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "ID ucapan tidak valid." },
        400,
        cors.headers,
      );
    }

    const { error: deleteErr } = await adminClient
      .from("wishes")
      .delete()
      .eq("id", wishId)
      .eq("order_id", orderRow.id);

    if (deleteErr) {
      return jsonResponse(
        { ok: false, code: "internal_error", error: "Gagal menghapus ucapan." },
        500,
        cors.headers,
      );
    }

    return jsonResponse({ ok: true, deleted_id: wishId }, 200, cors.headers);
  }

  return jsonResponse(
    { ok: false, code: "validation_error", error: "Aksi tidak dikenali." },
    400,
    cors.headers,
  );
});
