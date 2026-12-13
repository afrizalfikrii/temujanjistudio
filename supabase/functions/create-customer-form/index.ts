import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
      { error: "Server authentication configuration is incomplete" },
      500,
    );
  }

  try {
    const authorization = req.headers.get("Authorization")?.trim() ?? "";
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(authorization);
    const accessToken = bearerMatch ? bearerMatch[1].trim() : "";

    if (!accessToken) {
      return jsonResponse({ error: "Login required" }, 401);
    }

    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(accessToken);

    if (authError || !user?.id) {
      return jsonResponse({ error: "Invalid login session" }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: adminProfile, error: adminError } = await adminClient
      .from("admin_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      return jsonResponse({ error: "Could not verify admin access" }, 500);
    }

    if (!adminProfile) {
      return jsonResponse({ error: "Admin access denied" }, 403);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON payload" }, 400);
    }

    const orderId =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>).order_id
        : undefined;

    if (typeof orderId !== "string" || !UUID_REGEX.test(orderId)) {
      return jsonResponse({ error: "Invalid order_id" }, 400);
    }

    const { data: order, error: orderError } = await adminClient
      .from("orders")
      .select("id")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      return jsonResponse({ error: "Could not verify order" }, 500);
    }

    if (!order) {
      return jsonResponse({ error: "Order not found" }, 404);
    }

    const token = createRandomToken();
    const tokenHash = await hashToken(token);

    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const { error: insertError } = await adminClient
      .from("form_tokens")
      .insert({
        order_id: orderId,
        token_hash: tokenHash,
        expires_at: expiresAt,
      });

    if (insertError) {
      console.error("Failed to insert form token");
      return jsonResponse({ error: "Could not create form token" }, 500);
    }

    return jsonResponse({
      success: true,
      token,
      expires_at: expiresAt,
      message: "Customer form token created",
    });
  } catch {
    console.error("Unexpected error in create-customer-form");
    return jsonResponse({ error: "Internal server error" }, 500);
  }
});
