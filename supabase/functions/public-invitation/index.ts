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
  "Access-Control-Allow-Methods": "GET, OPTIONS",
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
const GALLERY_BUCKET = "wedding-galleries";
const SIGNED_URL_TTL_SECONDS = 3600; // 1 jam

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
      // Abaikan origin yang tidak valid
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
  if (configured.size > 0) {
    return configured;
  }

  if (isLocalSupabaseEnvironment(projectUrl)) {
    return new Set(DEFAULT_DEV_ORIGINS);
  }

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
    headers: {
      ...corsHeaders,
      ...SECURITY_HEADERS,
    },
  });
}

function notFoundResponse(corsHeaders: Record<string, string>): Response {
  // Respons seragam untuk semua kasus tidak ditemukan/belum terbit/dibatalkan
  // agar keberadaan pesanan tidak dapat ditebak.
  return jsonResponse(
    {
      ok: false,
      code: "not_found",
      error: "Undangan tidak ditemukan.",
    },
    404,
    corsHeaders,
  );
}

interface GalleryDbRow {
  storage_path: string;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
  photo_role: string | null;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey =
    Deno.env.get("DB_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  const allowedOrigins = resolveAllowedOrigins(supabaseUrl);
  const cors = evaluateCors(req, allowedOrigins);

  if (req.method === "OPTIONS") {
    if (!cors.allowed) {
      return new Response(null, { status: 403, headers: cors.headers });
    }
    return new Response(null, { status: 204, headers: cors.headers });
  }

  if (!cors.allowed) {
    return jsonResponse(
      { ok: false, code: "origin_not_allowed", error: "Origin tidak diizinkan." },
      403,
      cors.headers,
    );
  }

  if (req.method !== "GET") {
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

  const url = new URL(req.url);
  const template = (url.searchParams.get("template") ?? "").trim().toLowerCase();
  const slug = (url.searchParams.get("slug") ?? "").trim().toLowerCase();

  if (
    !ALLOWED_TEMPLATES.has(template) ||
    slug.length < 3 ||
    slug.length > 60 ||
    !SLUG_PATTERN.test(slug) ||
    RESERVED_SLUGS.has(slug)
  ) {
    return notFoundResponse(cors.headers);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Hanya baca pesanan berstatus published dengan template & slug persis.
  // Jangan pernah memilih kolom sensitif seperti customer_whatsapp, internal_notes, atau order_code.
  const { data: orderRow, error: orderErr } = await adminClient
    .from("orders")
    .select("id, template_slug, invitation_slug")
    .eq("template_slug", template)
    .eq("invitation_slug", slug)
    .eq("order_status", "published")
    .maybeSingle();

  if (orderErr) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Gagal memuat undangan." },
      500,
      cors.headers,
    );
  }

  if (!orderRow) {
    return notFoundResponse(cors.headers);
  }

  const [coupleRes, eventsRes, contentRes, galleriesRes, wishesRes] = await Promise.all([
    adminClient
      .from("couples")
      .select(
        "bride_full_name, bride_nickname, bride_father_name, bride_mother_name, groom_full_name, groom_nickname, groom_father_name, groom_mother_name, story",
      )
      .eq("order_id", orderRow.id)
      .maybeSingle(),
    adminClient
      .from("events")
      .select(
        "event_type, event_name, event_date, start_time, end_time, timezone, venue_name, full_address, maps_url, additional_info",
      )
      .eq("order_id", orderRow.id)
      .order("event_date", { ascending: true })
      .order("start_time", { ascending: true, nullsFirst: false }),
    adminClient
      .from("invitation_content")
      .select("opening_text, quote_text, closing_text, content, theme_settings")
      .eq("order_id", orderRow.id)
      .maybeSingle(),
    adminClient
      .from("galleries")
      .select("storage_path, caption, alt_text, display_order, is_cover, photo_role")
      .eq("order_id", orderRow.id)
      .order("is_cover", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(12),
    adminClient
      .from("wishes")
      .select("guest_name, message, created_at")
      .eq("order_id", orderRow.id)
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (
    coupleRes.error ||
    eventsRes.error ||
    contentRes.error ||
    galleriesRes.error ||
    wishesRes.error
  ) {
    return jsonResponse(
      { ok: false, code: "internal_error", error: "Gagal memuat data undangan." },
      500,
      cors.headers,
    );
  }

  if (!coupleRes.data) {
    return notFoundResponse(cors.headers);
  }

  const expectedPrefix = `orders/${orderRow.id.toLowerCase()}/`;
  const scopedGalleryRows = ((galleriesRes.data ?? []) as GalleryDbRow[]).filter(
    (row) => row.storage_path.startsWith(expectedPrefix),
  );

  let galleryOutput: Array<{
    url: string;
    caption: string | null;
    alt_text: string | null;
    display_order: number;
    is_cover: boolean;
    photo_role: string;
  }> = [];

  if (scopedGalleryRows.length > 0) {
    const paths = scopedGalleryRows.map((row) => row.storage_path);
    const { data: signedList, error: signErr } = await adminClient.storage
      .from(GALLERY_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

    if (!signErr && signedList) {
      galleryOutput = scopedGalleryRows
        .map((row, index) => {
          const signedUrl = signedList[index]?.signedUrl;
          if (!signedUrl) return null;
          return {
            url: signedUrl,
            caption: row.caption,
            alt_text: row.alt_text,
            display_order: row.display_order,
            is_cover: row.is_cover,
            photo_role: row.photo_role ?? "gallery",
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    }
  }

  const rawThemeSettings = contentRes.data?.theme_settings as
    | Record<string, unknown>
    | null
    | undefined;
  const musicTrack =
    rawThemeSettings && typeof rawThemeSettings.music_track === "string"
      ? rawThemeSettings.music_track.trim() || null
      : null;

  const rawFeatures =
    rawThemeSettings &&
    rawThemeSettings.features &&
    typeof rawThemeSettings.features === "object"
      ? (rawThemeSettings.features as Record<string, unknown>)
      : null;

  const features = {
    showCountdown:
      typeof rawFeatures?.showCountdown === "boolean"
        ? rawFeatures.showCountdown
        : true,
    showGift:
      typeof rawFeatures?.showGift === "boolean" ? rawFeatures.showGift : true,
    showRsvp:
      typeof rawFeatures?.showRsvp === "boolean" ? rawFeatures.showRsvp : true,
    showWishes:
      typeof rawFeatures?.showWishes === "boolean"
        ? rawFeatures.showWishes
        : true,
  };

  const rawContentObj = contentRes.data?.content as
    | Record<string, unknown>
    | null
    | undefined;
  const rawGiftObj =
    rawContentObj &&
    rawContentObj.gift &&
    typeof rawContentObj.gift === "object" &&
    !Array.isArray(rawContentObj.gift)
      ? (rawContentObj.gift as Record<string, unknown>)
      : null;

  const cleanGiftStr = (key: string): string | undefined => {
    const val = rawGiftObj?.[key];
    return typeof val === "string" && val.trim() ? val.trim() : undefined;
  };

  const rawGiftMapsUrl = cleanGiftStr("gift_maps_url");
  let safeGiftMapsUrl: string | undefined;
  if (rawGiftMapsUrl) {
    try {
      const parsed = new URL(rawGiftMapsUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        safeGiftMapsUrl = rawGiftMapsUrl;
      }
    } catch {
      safeGiftMapsUrl = undefined;
    }
  }

  const sanitizedGift = rawGiftObj
    ? {
        ...(cleanGiftStr("bank_name")
          ? { bank_name: cleanGiftStr("bank_name") }
          : {}),
        ...(cleanGiftStr("account_number")
          ? { account_number: cleanGiftStr("account_number") }
          : {}),
        ...(cleanGiftStr("account_holder")
          ? { account_holder: cleanGiftStr("account_holder") }
          : {}),
        ...(cleanGiftStr("gift_address")
          ? { gift_address: cleanGiftStr("gift_address") }
          : {}),
        ...(safeGiftMapsUrl ? { gift_maps_url: safeGiftMapsUrl } : {}),
      }
    : null;

  const rawStoryItems =
    rawContentObj && Array.isArray(rawContentObj.story_items)
      ? rawContentObj.story_items
      : [];
  const sanitizedStoryItems = rawStoryItems
    .slice(0, 12)
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const obj = item as Record<string, unknown>;
      const str = (k: string) => (typeof obj[k] === "string" ? obj[k].trim() : "");
      const year = str("year");
      const label = str("label");
      const title = str("title");
      const description = str("description");
      if (!title && !description) return null;
      return {
        year: year || "Kisah Kami",
        ...(label ? { label } : {}),
        title: title || "Momen Spesial",
        description,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const giftPayload =
    sanitizedGift && Object.keys(sanitizedGift).length > 0
      ? sanitizedGift
      : null;

  return jsonResponse(
    {
      ok: true,
      invitation: {
        template_slug: orderRow.template_slug,
        invitation_slug: orderRow.invitation_slug,
        couple: coupleRes.data,
        events: eventsRes.data ?? [],
        content: {
          opening_text: contentRes.data?.opening_text ?? null,
          quote_text: contentRes.data?.quote_text ?? null,
          closing_text: contentRes.data?.closing_text ?? null,
          music_track: musicTrack,
          features,
          gift: giftPayload,
          story_items: sanitizedStoryItems.length > 0 ? sanitizedStoryItems : null,
        },
        gallery: galleryOutput,
        wishes: wishesRes.data ?? [],
      },
    },
    200,
    cors.headers,
  );
});
