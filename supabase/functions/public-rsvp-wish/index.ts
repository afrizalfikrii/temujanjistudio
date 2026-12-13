import { createClient } from "npm:@supabase/supabase-js@2";

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:4174",
  "http://127.0.0.1:4174",
] as const;

const CORS_BASE_HEADERS = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
} as const;

const SECURITY_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
} as const;

const ALLOWED_TEMPLATES = new Set([
  "classique",
  "prestige",
  "verdant",
  "tendre",
  "monograph",
  "pusaka",
]);

const RESERVED_SLUGS = new Set([
  ...ALLOWED_TEMPLATES,
  "studio",
  "form",
  "admin",
  "api",
  "login",
  "assets",
  "demo",
]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_ATTENDANCE = new Set(["attending", "not_attending", "undecided"]);
const MAX_BODY_BYTES = 16 * 1024; // 16 KB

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

function cleanText(raw: unknown, minLen: number, maxLen: number): string | null {
  if (typeof raw !== "string" || raw.includes("\0")) return null;
  const trimmed = raw.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) return null;
  return trimmed;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey =
    Deno.env.get("DB_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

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

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (!Number.isFinite(contentLength) || contentLength > MAX_BODY_BYTES) {
    return jsonResponse(
      { ok: false, code: "payload_too_large", error: "Ukuran data terlalu besar." },
      413,
      cors.headers,
    );
  }

  let rawBytes: Uint8Array;
  try {
    rawBytes = new Uint8Array(await req.arrayBuffer());
  } catch {
    return jsonResponse(
      { ok: false, code: "validation_error", error: "Data tidak dapat dibaca." },
      400,
      cors.headers,
    );
  }

  if (rawBytes.byteLength === 0 || rawBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse(
      { ok: false, code: "validation_error", error: "Ukuran data tidak valid." },
      400,
      cors.headers,
    );
  }

  let body: Record<string, unknown>;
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

  const template =
    typeof body.template === "string" ? body.template.trim().toLowerCase() : "";
  const slug =
    typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const action = typeof body.action === "string" ? body.action.trim() : "";

  if (
    !ALLOWED_TEMPLATES.has(template) ||
    slug.length < 3 ||
    slug.length > 60 ||
    !SLUG_PATTERN.test(slug) ||
    RESERVED_SLUGS.has(slug)
  ) {
    return jsonResponse(
      { ok: false, code: "not_found", error: "Undangan tidak ditemukan." },
      404,
      cors.headers,
    );
  }

  if (action !== "rsvp" && action !== "wish") {
    return jsonResponse(
      { ok: false, code: "validation_error", error: "Aksi tidak dikenali." },
      400,
      cors.headers,
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: orderRow, error: orderErr } = await adminClient
    .from("orders")
    .select("id")
    .eq("template_slug", template)
    .eq("invitation_slug", slug)
    .eq("order_status", "published")
    .maybeSingle();

  if (orderErr) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Gagal memproses permintaan." },
      500,
      cors.headers,
    );
  }

  if (!orderRow) {
    return jsonResponse(
      { ok: false, code: "not_found", error: "Undangan tidak ditemukan." },
      404,
      cors.headers,
    );
  }

  const { data: contentMeta } = await adminClient
    .from("invitation_content")
    .select("theme_settings")
    .eq("order_id", orderRow.id)
    .maybeSingle();

  const rawFeatures = (
    contentMeta?.theme_settings as Record<string, unknown> | null | undefined
  )?.features as Record<string, unknown> | undefined;

  if (action === "rsvp" && rawFeatures?.showRsvp === false) {
    return jsonResponse(
      { ok: false, code: "feature_disabled", error: "Fitur RSVP tidak aktif pada undangan ini." },
      403,
      cors.headers,
    );
  }

  if (action === "wish" && rawFeatures?.showWishes === false) {
    return jsonResponse(
      { ok: false, code: "feature_disabled", error: "Fitur ucapan tidak aktif pada undangan ini." },
      403,
      cors.headers,
    );
  }

  if (action === "rsvp") {
    const guestName = cleanText(body.guest_name, 1, 100);
    const attendance =
      typeof body.attendance === "string" ? body.attendance.trim() : "";
    const rawCount = body.guest_count;

    if (!guestName) {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "Nama tamu wajib diisi (maks 100 karakter)." },
        400,
        cors.headers,
      );
    }

    if (!ALLOWED_ATTENDANCE.has(attendance)) {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "Pilihan kehadiran tidak valid." },
        400,
        cors.headers,
      );
    }

    const parsedCount =
      typeof rawCount === "number" && Number.isInteger(rawCount) ? rawCount : -1;
    if (parsedCount < 0 || parsedCount > 10) {
      return jsonResponse(
        { ok: false, code: "validation_error", error: "Jumlah tamu harus antara 0 hingga 10." },
        400,
        cors.headers,
      );
    }

    const finalCount = attendance === "not_attending" ? 0 : parsedCount;

    // Cegah pengiriman ganda identik dalam 60 detik terakhir
    const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
    const { count: dupCount } = await adminClient
      .from("rsvps")
      .select("id", { count: "exact", head: true })
      .eq("order_id", orderRow.id)
      .eq("guest_name", guestName)
      .eq("attendance", attendance)
      .gte("created_at", oneMinuteAgo);

    if ((dupCount ?? 0) > 0) {
      return jsonResponse(
        {
          ok: true,
          duplicate_ignored: true,
          message: "Konfirmasi kehadiran Anda sudah tercatat.",
        },
        200,
        cors.headers,
      );
    }

    const { error: insertErr } = await adminClient.from("rsvps").insert({
      order_id: orderRow.id,
      guest_name: guestName,
      attendance,
      guest_count: finalCount,
    });

    if (insertErr) {
      return jsonResponse(
        { ok: false, code: "internal_error", error: "Gagal menyimpan konfirmasi kehadiran." },
        500,
        cors.headers,
      );
    }

    return jsonResponse(
      { ok: true, message: "Konfirmasi kehadiran berhasil disimpan." },
      201,
      cors.headers,
    );
  }

  // action === "wish"
  const guestName = cleanText(body.guest_name, 1, 100);
  const message = cleanText(body.message, 1, 2000);

  if (!guestName) {
    return jsonResponse(
      { ok: false, code: "validation_error", error: "Nama pengirim wajib diisi (maks 100 karakter)." },
      400,
      cors.headers,
    );
  }

  if (!message) {
    return jsonResponse(
      { ok: false, code: "validation_error", error: "Ucapan wajib diisi (maks 2000 karakter)." },
      400,
      cors.headers,
    );
  }

  // Cegah pengiriman ulang ucapan identik dalam 5 menit terakhir
  const fiveMinutesAgo = new Date(Date.now() - 300_000).toISOString();
  const { count: dupWishCount } = await adminClient
    .from("wishes")
    .select("id", { count: "exact", head: true })
    .eq("order_id", orderRow.id)
    .eq("guest_name", guestName)
    .eq("message", message)
    .gte("created_at", fiveMinutesAgo);

  if ((dupWishCount ?? 0) > 0) {
    return jsonResponse(
      {
        ok: true,
        duplicate_ignored: true,
        message: "Ucapan Anda sudah tercatat.",
      },
      200,
      cors.headers,
    );
  }

  // Tetap gunakan default database (is_approved = false) untuk moderasi.
  const { error: wishErr } = await adminClient.from("wishes").insert({
    order_id: orderRow.id,
    guest_name: guestName,
    message,
  });

  if (wishErr) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Gagal menyimpan ucapan." },
      500,
      cors.headers,
    );
  }

  return jsonResponse(
    {
      ok: true,
      moderated: true,
      message: "Terima kasih, ucapan Anda telah diterima.",
    },
    201,
    cors.headers,
  );
});
