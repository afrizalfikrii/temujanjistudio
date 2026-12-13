import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PORTAL_TTL_DAYS = 90;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function createRandomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
  const serviceRoleKey = (
    Deno.env.get("DB_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  )?.trim();

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse(
      { error: "Konfigurasi autentikasi server belum lengkap." },
      500,
    );
  }

  try {
    const authorization = req.headers.get("Authorization")?.trim() ?? "";
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(authorization);
    const accessToken = bearerMatch ? bearerMatch[1].trim() : "";

    if (!accessToken) {
      return jsonResponse({ error: "Login admin diperlukan." }, 401);
    }

    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(accessToken);

    if (authError || !user?.id) {
      return jsonResponse({ error: "Sesi login admin tidak valid." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: adminProfile, error: adminErr } = await adminClient
      .from("admin_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminErr || !adminProfile) {
      return jsonResponse({ error: "Akses admin diperlukan." }, 403);
    }

    let body: { order_id?: unknown };
    try {
      body = (await req.json()) as { order_id?: unknown };
    } catch {
      return jsonResponse({ error: "Format permintaan tidak valid." }, 400);
    }

    const orderId = typeof body.order_id === "string" ? body.order_id.trim() : "";
    if (!UUID_REGEX.test(orderId)) {
      return jsonResponse({ error: "ID pesanan tidak valid." }, 400);
    }

    const { data: orderRow, error: orderErr } = await adminClient
      .from("orders")
      .select("id, order_status")
      .eq("id", orderId)
      .maybeSingle();

    if (orderErr || !orderRow) {
      return jsonResponse({ error: "Pesanan tidak ditemukan." }, 404);
    }

    if (orderRow.order_status === "cancelled") {
      return jsonResponse(
        { error: "Pesanan yang dibatalkan tidak dapat dibuatkan link portal." },
        409,
      );
    }

    // Cabut token aktif sebelumnya agar hanya satu link portal yang berlaku.
    const nowIso = new Date().toISOString();
    await adminClient
      .from("couple_portal_tokens")
      .update({ revoked_at: nowIso })
      .eq("order_id", orderId)
      .is("revoked_at", null);

    const rawToken = createRandomToken();
    const tokenHash = await hashToken(rawToken);
    const expiresAt = new Date(
      Date.now() + PORTAL_TTL_DAYS * 24 * 60 * 60 * 1000,
    ).toISOString();

    const { error: insertErr } = await adminClient
      .from("couple_portal_tokens")
      .insert({
        order_id: orderId,
        token_hash: tokenHash,
        expires_at: expiresAt,
        created_by: user.id,
      });

    if (insertErr) {
      return jsonResponse(
        { error: "Gagal membuat token portal mempelai." },
        500,
      );
    }

    return jsonResponse(
      {
        success: true,
        token: rawToken,
        expires_at: expiresAt,
      },
      201,
    );
  } catch {
    return jsonResponse(
      { error: "Terjadi kesalahan saat memproses permintaan." },
      500,
    );
  }
});
