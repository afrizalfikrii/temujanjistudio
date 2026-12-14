import { createClient } from "npm:@supabase/supabase-js@2";

// Origin development standar (hanya aktif otomatis saat runtime Supabase lokal;
// di cloud wajib dikonfigurasi eksplisit melalui environment variable ALLOWED_ORIGIN).
const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
] as const;

const CORS_BASE_HEADERS = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
} as const;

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
      // Abaikan nilai origin yang tidak valid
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

  // Fallback aman: jangan pernah fallback ke "*".
  // Hanya izinkan origin development lokal ketika berjalan di Supabase lokal;
  // di luar lokal tanpa ALLOWED_ORIGIN, tolak permintaan cross-origin browser.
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
    return {
      allowed: true,
      headers: { ...CORS_BASE_HEADERS },
    };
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
    return {
      allowed: false,
      headers: { ...CORS_BASE_HEADERS },
    };
  }

  return {
    allowed: true,
    headers: {
      ...CORS_BASE_HEADERS,
      "Access-Control-Allow-Origin": normalizedOrigin,
    },
  };
}

const MAX_JSON_BYTES = 64 * 1024; // 64 KB
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DISPLAY_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_THUMB_FILE_BYTES = 1 * 1024 * 1024; // 1 MB
const MAX_MULTIPART_BYTES = 8500 * 1024; // 8.5 MB (original 5 MB + display + thumb + overhead)
const MAX_GALLERY_PHOTOS = 12;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EVENT_TYPES = new Set([
  "akad",
  "resepsi",
  "ngunduh_mantu",
  "other",
]);

const UNAVAILABLE_ORDER_STATUSES = new Set(["cancelled", "published"]);

const RAW_TOKEN_REGEX = /^[0-9a-f]{64}$/i;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ALLOWED_MULTIPART_FIELDS = new Set([
  "action",
  "token",
  "file",
  "display_file",
  "thumb_file",
  "caption",
  "alt_text",
  "display_order",
  "is_cover",
  "photo_role",
]);

const ALLOWED_PHOTO_ROLES = new Set([
  "hero",
  "bride",
  "groom",
  "story",
  "closing",
  "gallery",
]);

const ALLOWED_JSON_ROOT_KEYS_BY_ACTION: Record<string, Set<string>> = {
  inspect: new Set(["action", "token"]),
  "delete-gallery": new Set(["action", "token", "gallery_id"]),
  "update-gallery-role": new Set(["action", "token", "gallery_id", "photo_role"]),
  submit: new Set(["action", "token", "payload"]),
};

const ALLOWED_SUBMIT_KEYS = new Set([
  "couple",
  "events",
  "invitation_content",
]);

const ALLOWED_COUPLE_KEYS = new Set([
  "bride_full_name",
  "bride_nickname",
  "bride_father_name",
  "bride_mother_name",
  "groom_full_name",
  "groom_nickname",
  "groom_father_name",
  "groom_mother_name",
  "story",
]);

const ALLOWED_EVENT_KEYS = new Set([
  "event_type",
  "event_name",
  "event_date",
  "start_time",
  "end_time",
  "timezone",
  "venue_name",
  "full_address",
  "maps_url",
  "additional_info",
]);

const ALLOWED_CONTENT_KEYS = new Set([
  "opening_text",
  "quote_text",
  "closing_text",
  "gift",
  "story_items",
  "family_info",
  "extras",
]);

const ALLOWED_GIFT_KEYS = new Set([
  "bank_name",
  "account_number",
  "account_holder",
  "gift_address",
  "gift_maps_url",
]);

const ALLOWED_FAMILY_INFO_KEYS = new Set([
  "bride_gender",
  "bride_child_order",
  "bride_child_order_custom",
  "bride_child_order_text",
  "bride_instagram",
  "groom_gender",
  "groom_child_order",
  "groom_child_order_custom",
  "groom_child_order_text",
  "groom_instagram",
]);

const ALLOWED_EXTRAS_KEYS = new Set([
  "rsvp_deadline",
  "hashtag",
  "intro_greeting",
  "intro_quote_translation",
]);

const ALLOWED_STORY_ITEM_KEYS = new Set([
  "year",
  "label",
  "title",
  "description",
]);

const ALLOWED_CHILD_ORDERS = new Set([
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "youngest",
  "only",
  "hidden",
  "custom",
]);

const ALLOWED_GENDERS = new Set(["female", "male"]);

type ErrorCode =
  | "invalid_token"
  | "expired_token"
  | "used_token"
  | "revoked_token"
  | "order_unavailable"
  | "gallery_limit_reached"
  | "payload_too_large"
  | "validation_error"
  | "internal_error";

function createCorsResponder(corsHeaders: Record<string, string>) {
  function errorResponse(
    code: ErrorCode,
    error: string,
    status: number,
    extra?: Record<string, unknown>,
  ): Response {
    return new Response(
      JSON.stringify({ ok: false, code, error, ...(extra ?? {}) }),
      {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  function successResponse(
    body: Record<string, unknown>,
    status = 200,
  ): Response {
    return new Response(JSON.stringify({ ok: true, ...body }), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return { errorResponse, successResponse };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

function hasOnlyAllowedKeys(
  obj: Record<string, unknown>,
  allowed: Set<string>,
): boolean {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) return false;
  }
  return true;
}

async function readBoundedBytes(
  req: Request,
  maxBytes: number,
): Promise<
  | { ok: true; bytes: Uint8Array }
  | { ok: false; code: ErrorCode; status: number; error: string }
> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader);
    if (!Number.isFinite(declaredLength) || declaredLength < 0) {
      return {
        ok: false,
        code: "validation_error",
        status: 400,
        error: "Header Content-Length tidak valid.",
      };
    }
    if (declaredLength > maxBytes) {
      return {
        ok: false,
        code: "payload_too_large",
        status: 413,
        error: "Ukuran permintaan melebihi batas maksimal yang diizinkan.",
      };
    }
  }

  if (!req.body) {
    return {
      ok: false,
      code: "validation_error",
      status: 400,
      error: "Body permintaan tidak boleh kosong.",
    };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return {
          ok: false,
          code: "payload_too_large",
          status: 413,
          error: "Ukuran permintaan melebihi batas maksimal yang diizinkan.",
        };
      }
      chunks.push(value);
    }
  } catch {
    return {
      ok: false,
      code: "validation_error",
      status: 400,
      error: "Gagal membaca body permintaan.",
    };
  }

  if (totalBytes === 0) {
    return {
      ok: false,
      code: "validation_error",
      status: 400,
      error: "Body permintaan kosong.",
    };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, bytes: merged };
}

async function hashToken(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function detectImageExtensionFromMagicBytes(
  bytes: Uint8Array,
  declaredMime: string,
): string | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (
    declaredMime === "image/jpeg" &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    declaredMime === "image/png" &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    declaredMime === "image/webp" &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

function isOrderScopedStoragePath(
  storagePath: unknown,
  orderId: string,
): storagePath is string {
  if (typeof storagePath !== "string" || storagePath.length === 0) {
    return false;
  }
  if (
    storagePath.includes("\0") ||
    storagePath.includes("..") ||
    storagePath.includes("\\") ||
    storagePath.startsWith("/")
  ) {
    return false;
  }
  const expectedPrefix = `orders/${orderId.toLowerCase()}/`;
  if (!storagePath.toLowerCase().startsWith(expectedPrefix)) {
    return false;
  }
  const remainder = storagePath.slice(expectedPrefix.length);
  return remainder.length > 0 && !remainder.includes("/");
}

function parseOptionalStringField(
  value: unknown,
  fieldLabel: string,
  maxLen: number,
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (value === null || value === undefined) {
    return { ok: true, value: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: `${fieldLabel} harus berupa teks.` };
  }
  if (value.includes("\0")) {
    return { ok: false, error: `${fieldLabel} mengandung karakter tidak valid.` };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }
  if (trimmed.length > maxLen) {
    return {
      ok: false,
      error: `${fieldLabel} maksimal ${maxLen} karakter.`,
    };
  }
  return { ok: true, value: trimmed };
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isValidIanaTimezone(tz: string): boolean {
  if (!tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

interface ValidatedContext {
  tokenId: string;
  tokenHash: string;
  orderId: string;
  expiresAt: string;
  orderSummary: {
    order_code: string | null;
    customer_name: string;
    template_slug: string;
    order_status: string;
  };
}

async function validateTokenAndOrder(
  adminClient: ReturnType<typeof createClient>,
  rawToken: unknown,
): Promise<
  | { ok: true; ctx: ValidatedContext }
  | { ok: false; status: number; code: ErrorCode; error: string }
> {
  if (typeof rawToken !== "string" || !RAW_TOKEN_REGEX.test(rawToken.trim())) {
    return {
      ok: false,
      status: 400,
      code: "invalid_token",
      error: "Tautan formulir tidak valid.",
    };
  }

  const tokenHash = await hashToken(rawToken.trim());
  const { data: row, error: tokenErr } = await adminClient
    .from("form_tokens")
    .select("id, order_id, expires_at, used_at, revoked_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (tokenErr) {
    return {
      ok: false,
      status: 500,
      code: "internal_error",
      error: "Gagal memeriksa status tautan formulir.",
    };
  }

  if (!row) {
    return {
      ok: false,
      status: 404,
      code: "invalid_token",
      error: "Tautan formulir tidak ditemukan atau tidak valid.",
    };
  }

  if (row.revoked_at) {
    return {
      ok: false,
      status: 403,
      code: "revoked_token",
      error: "Tautan formulir telah dicabut oleh admin.",
    };
  }

  if (row.used_at) {
    return {
      ok: false,
      status: 409,
      code: "used_token",
      error: "Formulir ini sudah pernah dikirimkan.",
    };
  }

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    return {
      ok: false,
      status: 410,
      code: "expired_token",
      error: "Tautan formulir telah kedaluwarsa.",
    };
  }

  // Selalu periksa status pesanan terbaru dari database untuk setiap aksi
  const { data: orderRow, error: orderErr } = await adminClient
    .from("orders")
    .select("id, order_code, customer_name, template_slug, order_status")
    .eq("id", row.order_id)
    .maybeSingle();

  if (orderErr) {
    return {
      ok: false,
      status: 500,
      code: "internal_error",
      error: "Gagal memeriksa status pesanan.",
    };
  }

  if (!orderRow || UNAVAILABLE_ORDER_STATUSES.has(orderRow.order_status)) {
    return {
      ok: false,
      status: 403,
      code: "order_unavailable",
      error:
        "Pesanan sudah dibatalkan atau sudah diterbitkan sehingga formulir tidak dapat digunakan.",
    };
  }

  return {
    ok: true,
    ctx: {
      tokenId: row.id,
      tokenHash,
      orderId: row.order_id,
      expiresAt: row.expires_at,
      orderSummary: {
        order_code: orderRow.order_code,
        customer_name: orderRow.customer_name,
        template_slug: orderRow.template_slug,
        order_status: orderRow.order_status,
      },
    },
  };
}

function mapRpcErrorCode(rawCode: unknown): {
  code: ErrorCode;
  status: number;
} {
  switch (rawCode) {
    case "invalid_token":
      return { code: "invalid_token", status: 404 };
    case "revoked_token":
      return { code: "revoked_token", status: 403 };
    case "used_token":
      return { code: "used_token", status: 409 };
    case "expired_token":
      return { code: "expired_token", status: 410 };
    case "order_unavailable":
      return { code: "order_unavailable", status: 403 };
    case "gallery_limit_reached":
      return { code: "gallery_limit_reached", status: 409 };
    case "gallery_not_found":
      return { code: "validation_error", status: 404 };
    case "validation_error":
      return { code: "validation_error", status: 400 };
    default:
      return { code: "internal_error", status: 500 };
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  const projectUrl = (
    Deno.env.get("PROJECT_URL") ?? Deno.env.get("SUPABASE_URL")
  )?.trim();
  const allowedOrigins = resolveAllowedOrigins(projectUrl);
  const cors = evaluateCors(req, allowedOrigins);
  const { errorResponse, successResponse } = createCorsResponder(cors.headers);

  if (req.method === "OPTIONS") {
    if (!cors.allowed) {
      return errorResponse(
        "validation_error",
        "Origin tidak diizinkan oleh kebijakan CORS.",
        403,
      );
    }
    return new Response("ok", { status: 200, headers: cors.headers });
  }

  if (!cors.allowed) {
    return errorResponse(
      "validation_error",
      "Origin tidak diizinkan oleh kebijakan CORS.",
      403,
    );
  }

  if (req.method !== "POST") {
    return errorResponse("validation_error", "Method not allowed.", 405);
  }

  const serviceRoleKey = (
    Deno.env.get("DB_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  )?.trim();

  if (!projectUrl || !serviceRoleKey) {
    return errorResponse(
      "internal_error",
      "Layanan belum terkonfigurasi dengan lengkap.",
      500,
    );
  }

  const adminClient = createClient(projectUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const rawContentType = req.headers.get("content-type") ?? "";
  const contentTypeLower = rawContentType.toLowerCase();

  try {
    // =========================================================================
    // A. MULTIPART UPLOAD GALERI (maks. 6 MB stream, file 5 MB, maks. 12 foto)
    // =========================================================================
    if (contentTypeLower.includes("multipart/form-data")) {
      const bounded = await readBoundedBytes(req, MAX_MULTIPART_BYTES);
      if (!bounded.ok) {
        return errorResponse(bounded.code, bounded.error, bounded.status);
      }

      const boundedReq = new Request(req.url, {
        method: "POST",
        headers: { "Content-Type": rawContentType },
        body: bounded.bytes,
      });

      let formData: FormData;
      try {
        formData = await boundedReq.formData();
      } catch {
        return errorResponse(
          "validation_error",
          "Format multipart/form-data tidak valid.",
          400,
        );
      }

      for (const fieldName of formData.keys()) {
        if (!ALLOWED_MULTIPART_FIELDS.has(fieldName)) {
          return errorResponse(
            "validation_error",
            "Field multipart tidak diizinkan.",
            400,
          );
        }
      }

      if (formData.get("action") !== "upload-gallery") {
        return errorResponse(
          "validation_error",
          "Aksi multipart tidak valid.",
          400,
        );
      }

      const tokenCheck = await validateTokenAndOrder(
        adminClient,
        formData.get("token"),
      );
      if (!tokenCheck.ok) {
        return errorResponse(
          tokenCheck.code,
          tokenCheck.error,
          tokenCheck.status,
        );
      }

      const { ctx } = tokenCheck;

      // Cek awal jumlah foto sebelum memproses file dan mengunggah ke Storage
      const { count: currentCount, error: countErr } = await adminClient
        .from("galleries")
        .select("id", { count: "exact", head: true })
        .eq("order_id", ctx.orderId);

      if (countErr) {
        return errorResponse(
          "internal_error",
          "Gagal memeriksa kuota galeri pesanan.",
          500,
        );
      }

      const existingCount = currentCount ?? 0;
      if (existingCount >= MAX_GALLERY_PHOTOS) {
        return errorResponse(
          "gallery_limit_reached",
          "Batas maksimal 12 foto per pesanan telah tercapai.",
          409,
          {
            current_count: existingCount,
            max_count: MAX_GALLERY_PHOTOS,
          },
        );
      }

      const file = formData.get("file");
      if (!(file instanceof File)) {
        return errorResponse(
          "validation_error",
          "File gambar wajib dilampirkan.",
          400,
        );
      }

      if (
        !ALLOWED_MIME_TYPES.has(file.type) ||
        file.size <= 0 ||
        file.size > MAX_FILE_BYTES
      ) {
        return errorResponse(
          "validation_error",
          "File harus berformat JPEG, PNG, atau WebP dengan ukuran maksimal 5 MB.",
          400,
        );
      }

      const fileBytes = new Uint8Array(await file.arrayBuffer());
      const ext = detectImageExtensionFromMagicBytes(fileBytes, file.type);
      if (!ext) {
        return errorResponse(
          "validation_error",
          "Isi file tidak cocok dengan format gambar JPEG, PNG, atau WebP.",
          400,
        );
      }

      const displayFileRaw = formData.get("display_file");
      let displayBytes: Uint8Array | null = null;
      if (displayFileRaw !== null) {
        if (
          !(displayFileRaw instanceof File) ||
          displayFileRaw.type !== "image/webp" ||
          displayFileRaw.size <= 0 ||
          displayFileRaw.size > MAX_DISPLAY_FILE_BYTES
        ) {
          return errorResponse(
            "validation_error",
            "Versi display harus berformat WebP dengan ukuran maksimal 2 MB.",
            400,
          );
        }
        const bytes = new Uint8Array(await displayFileRaw.arrayBuffer());
        if (detectImageExtensionFromMagicBytes(bytes, "image/webp") !== "webp") {
          return errorResponse(
            "validation_error",
            "Isi file display bukan WebP yang valid.",
            400,
          );
        }
        displayBytes = bytes;
      }

      const thumbFileRaw = formData.get("thumb_file");
      let thumbBytes: Uint8Array | null = null;
      if (thumbFileRaw !== null) {
        if (
          !(thumbFileRaw instanceof File) ||
          thumbFileRaw.type !== "image/webp" ||
          thumbFileRaw.size <= 0 ||
          thumbFileRaw.size > MAX_THUMB_FILE_BYTES
        ) {
          return errorResponse(
            "validation_error",
            "Versi thumbnail harus berformat WebP dengan ukuran maksimal 1 MB.",
            400,
          );
        }
        const bytes = new Uint8Array(await thumbFileRaw.arrayBuffer());
        if (detectImageExtensionFromMagicBytes(bytes, "image/webp") !== "webp") {
          return errorResponse(
            "validation_error",
            "Isi file thumbnail bukan WebP yang valid.",
            400,
          );
        }
        thumbBytes = bytes;
      }

      const displayOrderRaw = formData.get("display_order");
      let displayOrder = existingCount;
      if (displayOrderRaw !== null) {
        if (typeof displayOrderRaw !== "string") {
          return errorResponse(
            "validation_error",
            "Nilai display_order tidak valid.",
            400,
          );
        }
        const parsedOrder = Number(displayOrderRaw);
        if (!Number.isInteger(parsedOrder) || parsedOrder < 0 || parsedOrder > 100) {
          return errorResponse(
            "validation_error",
            "Urutan foto harus bilangan bulat antara 0 hingga 100.",
            400,
          );
        }
        displayOrder = parsedOrder;
      }

      const isCoverRaw = formData.get("is_cover");
      if (
        isCoverRaw !== null &&
        isCoverRaw !== "true" &&
        isCoverRaw !== "false"
      ) {
        return errorResponse(
          "validation_error",
          "Nilai is_cover harus berupa true atau false.",
          400,
        );
      }
      const isCover = isCoverRaw === "true";

      const photoRoleRaw = formData.get("photo_role");
      let photoRole = "gallery";
      if (photoRoleRaw !== null) {
        if (typeof photoRoleRaw !== "string" || !ALLOWED_PHOTO_ROLES.has(photoRoleRaw.trim())) {
          return errorResponse(
            "validation_error",
            "Peran lokasi foto tidak valid.",
            400,
          );
        }
        photoRole = photoRoleRaw.trim();
      }

      const captionCheck = parseOptionalStringField(
        formData.get("caption"),
        "Caption",
        200,
      );
      if (!captionCheck.ok) {
        return errorResponse("validation_error", captionCheck.error, 400);
      }

      const altCheck = parseOptionalStringField(
        formData.get("alt_text"),
        "Alt text",
        200,
      );
      if (!altCheck.ok) {
        return errorResponse("validation_error", altCheck.error, 400);
      }

      const orderPrefix = `orders/${ctx.orderId.toLowerCase()}`;
      const baseUuid = crypto.randomUUID().toLowerCase();
      const storagePath = `${orderPrefix}/${baseUuid}.${ext}`;
      const displayPath = displayBytes ? `${orderPrefix}/${baseUuid}-display.webp` : null;
      const thumbPath = thumbBytes ? `${orderPrefix}/${baseUuid}-thumb.webp` : null;

      const uploadedPaths: string[] = [];
      const uploadTargets: Array<{ path: string; bytes: Uint8Array; contentType: string }> = [
        { path: storagePath, bytes: fileBytes, contentType: file.type },
        ...(displayPath && displayBytes
          ? [{ path: displayPath, bytes: displayBytes, contentType: "image/webp" }]
          : []),
        ...(thumbPath && thumbBytes
          ? [{ path: thumbPath, bytes: thumbBytes, contentType: "image/webp" }]
          : []),
      ];

      for (const target of uploadTargets) {
        const { error: uploadErr } = await adminClient.storage
          .from("wedding-galleries")
          .upload(target.path, target.bytes, {
            contentType: target.contentType,
            upsert: false,
          });
        if (uploadErr) {
          if (uploadedPaths.length > 0) {
            await adminClient.storage.from("wedding-galleries").remove(uploadedPaths);
          }
          return errorResponse(
            "internal_error",
            "Gagal mengunggah foto ke penyimpanan privat.",
            500,
          );
        }
        uploadedPaths.push(target.path);
      }

      // Simpan metadata foto & cek batas 12 foto secara atomik di database (mencegah race condition)
      const { data: rpcRaw, error: rpcErr } = await adminClient.rpc(
        "add_customer_gallery_photo",
        {
          p_token_hash: ctx.tokenHash,
          p_expected_order_id: ctx.orderId,
          p_storage_path: storagePath,
          p_caption: captionCheck.value,
          p_alt_text: altCheck.value,
          p_display_order: displayOrder,
          p_is_cover: isCover,
          p_photo_role: photoRole,
          p_display_path: displayPath,
          p_thumb_path: thumbPath,
        },
      );

      if (rpcErr || !isPlainObject(rpcRaw) || typeof rpcRaw.ok !== "boolean") {
        await adminClient.storage
          .from("wedding-galleries")
          .remove(uploadedPaths);
        return errorResponse(
          "internal_error",
          "Gagal menyimpan metadata galeri.",
          500,
        );
      }

      if (rpcRaw.ok !== true) {
        await adminClient.storage
          .from("wedding-galleries")
          .remove(uploadedPaths);
        const mapped = mapRpcErrorCode(rpcRaw.code);
        const safeErrorMessage =
          mapped.code !== "internal_error" && typeof rpcRaw.error === "string"
            ? rpcRaw.error
            : "Gagal menyimpan foto galeri.";
        const extra =
          mapped.code === "gallery_limit_reached"
            ? {
                current_count: rpcRaw.current_count ?? MAX_GALLERY_PHOTOS,
                max_count: rpcRaw.max_count ?? MAX_GALLERY_PHOTOS,
              }
            : undefined;
        return errorResponse(
          mapped.code,
          safeErrorMessage,
          mapped.status,
          extra,
        );
      }

      // Dari titik ini, transaksi DB sudah berhasil (ok === true):
      // file di Storage TIDAK boleh dihapus meskipun signed URL gagal dibuat.
      if (!isPlainObject(rpcRaw.photo)) {
        return errorResponse(
          "internal_error",
          "Respons metadata galeri dari database tidak lengkap.",
          500,
        );
      }

      const photoRecord = rpcRaw.photo;
      const previewPath = thumbPath ?? displayPath ?? storagePath;
      const { data: signed } = await adminClient.storage
        .from("wedding-galleries")
        .createSignedUrl(previewPath, 3600);

      return successResponse({
        photo: {
          ...photoRecord,
          signedUrl: signed?.signedUrl ?? null,
          thumbUrl: signed?.signedUrl ?? null,
        },
        current_count: rpcRaw.current_count,
        max_count: rpcRaw.max_count,
      });
    }

    // =========================================================================
    // B. JSON ACTIONS: inspect, delete-gallery, submit (maks. 64 KB)
    // =========================================================================
    if (!contentTypeLower.includes("application/json")) {
      return errorResponse(
        "validation_error",
        "Content-Type harus application/json atau multipart/form-data.",
        415,
      );
    }

    const boundedJson = await readBoundedBytes(req, MAX_JSON_BYTES);
    if (!boundedJson.ok) {
      return errorResponse(
        boundedJson.code,
        boundedJson.error,
        boundedJson.status,
      );
    }

    let decodedText: string;
    try {
      decodedText = new TextDecoder("utf-8", { fatal: true }).decode(
        boundedJson.bytes,
      );
    } catch {
      return errorResponse(
        "validation_error",
        "Encoding payload harus UTF-8 yang valid.",
        400,
      );
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(decodedText);
    } catch {
      return errorResponse(
        "validation_error",
        "Format JSON tidak valid.",
        400,
      );
    }

    if (!isPlainObject(parsedBody)) {
      return errorResponse(
        "validation_error",
        "Payload harus berupa JSON object.",
        400,
      );
    }

    const action = parsedBody.action;
    if (
      typeof action !== "string" ||
      !(action in ALLOWED_JSON_ROOT_KEYS_BY_ACTION)
    ) {
      return errorResponse(
        "validation_error",
        "Aksi formulir tidak dikenali.",
        400,
      );
    }

    if (
      !hasOnlyAllowedKeys(
        parsedBody,
        ALLOWED_JSON_ROOT_KEYS_BY_ACTION[action],
      )
    ) {
      return errorResponse(
        "validation_error",
        "Permintaan mengandung properti yang tidak diizinkan.",
        400,
      );
    }

    const tokenCheck = await validateTokenAndOrder(
      adminClient,
      parsedBody.token,
    );
    if (!tokenCheck.ok) {
      return errorResponse(
        tokenCheck.code,
        tokenCheck.error,
        tokenCheck.status,
      );
    }

    const { ctx } = tokenCheck;

    // 1. INSPECT
    if (action === "inspect") {
      const [
        { data: coupleRow, error: coupleErr },
        { data: eventRows, error: eventsErr },
        { data: contentRow, error: contentErr },
        { data: galleryRows, error: galleriesErr },
      ] = await Promise.all([
        adminClient
          .from("couples")
          .select("*")
          .eq("order_id", ctx.orderId)
          .maybeSingle(),
        adminClient
          .from("events")
          .select("*")
          .eq("order_id", ctx.orderId)
          .order("event_date", { ascending: true }),
        adminClient
          .from("invitation_content")
          .select("*")
          .eq("order_id", ctx.orderId)
          .maybeSingle(),
        adminClient
          .from("galleries")
          .select("*")
          .eq("order_id", ctx.orderId)
          .order("display_order", { ascending: true }),
      ]);

      if (coupleErr || eventsErr || contentErr || galleriesErr) {
        return errorResponse(
          "internal_error",
          "Gagal memuat data formulir dari server.",
          500,
        );
      }

      const galleries = galleryRows ?? [];
      let signedMap = new Map<string, string | null>();
      if (galleries.length > 0) {
        const previewPaths = Array.from(
          new Set(
            galleries.map(
              (g) =>
                (g.thumb_path as string | null) ??
                (g.display_path as string | null) ??
                (g.storage_path as string),
            ),
          ),
        );
        const { data: signedList } = await adminClient.storage
          .from("wedding-galleries")
          .createSignedUrls(previewPaths, 3600);
        if (signedList) {
          signedMap = new Map(
            signedList.map((s) => [s.path ?? "", s.signedUrl ?? null]),
          );
        }
      }

      return successResponse({
        expires_at: ctx.expiresAt,
        max_gallery_photos: MAX_GALLERY_PHOTOS,
        order: {
          order_code: ctx.orderSummary.order_code,
          customer_name: ctx.orderSummary.customer_name,
          template_slug: ctx.orderSummary.template_slug,
        },
        couple: coupleRow ?? null,
        events: eventRows ?? [],
        invitation_content: contentRow ?? null,
        galleries: galleries.map((g) => {
          const previewPath =
            (g.thumb_path as string | null) ??
            (g.display_path as string | null) ??
            (g.storage_path as string);
          const url = signedMap.get(previewPath) ?? null;
          return {
            ...g,
            signedUrl: url,
            thumbUrl: url,
          };
        }),
      });
    }

    // 2B. UPDATE-GALLERY-ROLE
    if (action === "update-gallery-role") {
      const galleryId = parsedBody.gallery_id;
      const photoRole = parsedBody.photo_role;
      if (typeof galleryId !== "string" || !UUID_REGEX.test(galleryId)) {
        return errorResponse(
          "validation_error",
          "ID foto galeri tidak valid.",
          400,
        );
      }
      if (typeof photoRole !== "string" || !ALLOWED_PHOTO_ROLES.has(photoRole.trim())) {
        return errorResponse(
          "validation_error",
          "Peran lokasi foto tidak valid.",
          400,
        );
      }

      const { data: rpcRaw, error: rpcErr } = await adminClient.rpc(
        "update_customer_gallery_photo_role",
        {
          p_token_hash: ctx.tokenHash,
          p_expected_order_id: ctx.orderId,
          p_gallery_id: galleryId,
          p_photo_role: photoRole.trim(),
        },
      );

      if (rpcErr || !isPlainObject(rpcRaw) || typeof rpcRaw.ok !== "boolean") {
        return errorResponse(
          "internal_error",
          "Gagal memperbarui lokasi foto.",
          500,
        );
      }

      if (!rpcRaw.ok) {
        const mapped = mapRpcErrorCode(rpcRaw.code);
        return errorResponse(
          mapped.code,
          typeof rpcRaw.error === "string"
            ? rpcRaw.error
            : "Gagal memperbarui lokasi foto.",
          mapped.status,
        );
      }

      return successResponse({ photo: rpcRaw.photo });
    }

    // 2. DELETE-GALLERY
    if (action === "delete-gallery") {
      const galleryId = parsedBody.gallery_id;
      if (typeof galleryId !== "string" || !UUID_REGEX.test(galleryId)) {
        return errorResponse(
          "validation_error",
          "ID foto galeri tidak valid.",
          400,
        );
      }

      // 1. Ambil seluruh path file terlebih dahulu TANPA menghapus record DB
      const { data: targetRaw, error: targetErr } = await adminClient.rpc(
        "get_customer_gallery_for_delete",
        {
          p_token_hash: ctx.tokenHash,
          p_expected_order_id: ctx.orderId,
          p_gallery_id: galleryId,
        },
      );

      if (targetErr || !isPlainObject(targetRaw) || typeof targetRaw.ok !== "boolean") {
        return errorResponse(
          "internal_error",
          "Gagal memverifikasi foto galeri yang akan dihapus.",
          500,
        );
      }

      if (targetRaw.ok !== true) {
        const mapped = mapRpcErrorCode(targetRaw.code);
        return errorResponse(
          mapped.code,
          mapped.code !== "internal_error" && typeof targetRaw.error === "string"
            ? targetRaw.error
            : "Gagal memverifikasi foto galeri.",
          mapped.status,
        );
      }

      const candidatePaths = [
        targetRaw.storage_path,
        targetRaw.display_path,
        targetRaw.thumb_path,
      ].filter((p): p is string => typeof p === "string" && p.trim().length > 0);

      for (const path of candidatePaths) {
        if (!isOrderScopedStoragePath(path, ctx.orderId)) {
          return errorResponse(
            "internal_error",
            "Lokasi file penyimpanan tidak memenuhi validasi kepemilikan pesanan.",
            500,
          );
        }
      }

      // 2. Hapus seluruh file (original, display, thumb) dari Storage TERLEBIH DAHULU
      if (candidatePaths.length > 0) {
        const { error: removeErr } = await adminClient.storage
          .from("wedding-galleries")
          .remove(candidatePaths);

        if (removeErr) {
          return errorResponse(
            "internal_error",
            "Gagal menghapus file foto dari penyimpanan privat. Data foto dipertahankan agar Anda dapat mencoba hapus ulang.",
            500,
            {
              metadata_deleted: false,
              storage_cleanup_failed: true,
              retry_recommended: true,
            },
          );
        }
      }

      // 3. Baru hapus record database setelah Storage dipastikan aman terhapus
      const { data: rpcRaw, error: rpcErr } = await adminClient.rpc(
        "delete_customer_gallery_photo",
        {
          p_token_hash: ctx.tokenHash,
          p_expected_order_id: ctx.orderId,
          p_gallery_id: galleryId,
        },
      );

      if (rpcErr || !isPlainObject(rpcRaw) || typeof rpcRaw.ok !== "boolean") {
        return errorResponse(
          "internal_error",
          "File penyimpanan telah dihapus, tetapi gagal menghapus metadata galeri. Muat ulang halaman lalu coba hapus ulang.",
          500,
        );
      }

      if (rpcRaw.ok !== true) {
        const mapped = mapRpcErrorCode(rpcRaw.code);
        const safeErrorMessage =
          mapped.code !== "internal_error" && typeof rpcRaw.error === "string"
            ? rpcRaw.error
            : "Gagal menghapus foto galeri.";
        return errorResponse(
          mapped.code,
          safeErrorMessage,
          mapped.status,
        );
      }

      return successResponse({});
    }

    // 3. SUBMIT (Validasi ketat lalu eksekusi transaksi atomik lewat RPC)
    const payload = parsedBody.payload;
    if (!isPlainObject(payload) || !hasOnlyAllowedKeys(payload, ALLOWED_SUBMIT_KEYS)) {
      return errorResponse(
        "validation_error",
        "Payload formulir tidak valid atau memiliki field yang tidak diizinkan.",
        400,
      );
    }

    const rawCouple = payload.couple;
    const rawEvents = payload.events;
    const rawContent = payload.invitation_content;

    if (
      !isPlainObject(rawCouple) ||
      !hasOnlyAllowedKeys(rawCouple, ALLOWED_COUPLE_KEYS)
    ) {
      return errorResponse(
        "validation_error",
        "Data pasangan tidak valid.",
        400,
      );
    }

    if (
      !isPlainObject(rawContent) ||
      !hasOnlyAllowedKeys(rawContent, ALLOWED_CONTENT_KEYS)
    ) {
      return errorResponse(
        "validation_error",
        "Data konten undangan tidak valid.",
        400,
      );
    }

    const brideFull = parseOptionalStringField(
      rawCouple.bride_full_name,
      "Nama lengkap mempelai wanita",
      160,
    );
    const groomFull = parseOptionalStringField(
      rawCouple.groom_full_name,
      "Nama lengkap mempelai pria",
      160,
    );

    if (!brideFull.ok || !brideFull.value || brideFull.value.length < 2) {
      return errorResponse(
        "validation_error",
        brideFull.ok
          ? "Nama lengkap mempelai wanita wajib diisi (minimal 2 karakter)."
          : brideFull.error,
        400,
      );
    }

    if (!groomFull.ok || !groomFull.value || groomFull.value.length < 2) {
      return errorResponse(
        "validation_error",
        groomFull.ok
          ? "Nama lengkap mempelai pria wajib diisi (minimal 2 karakter)."
          : groomFull.error,
        400,
      );
    }

    const brideNickname = parseOptionalStringField(
      rawCouple.bride_nickname,
      "Nama panggilan mempelai wanita",
      80,
    );
    const brideFather = parseOptionalStringField(
      rawCouple.bride_father_name,
      "Nama ayah mempelai wanita",
      160,
    );
    const brideMother = parseOptionalStringField(
      rawCouple.bride_mother_name,
      "Nama ibu mempelai wanita",
      160,
    );
    const groomNickname = parseOptionalStringField(
      rawCouple.groom_nickname,
      "Nama panggilan mempelai pria",
      80,
    );
    const groomFather = parseOptionalStringField(
      rawCouple.groom_father_name,
      "Nama ayah mempelai pria",
      160,
    );
    const groomMother = parseOptionalStringField(
      rawCouple.groom_mother_name,
      "Nama ibu mempelai pria",
      160,
    );
    const story = parseOptionalStringField(
      rawCouple.story,
      "Cerita pasangan",
      4000,
    );

    for (const check of [
      brideNickname,
      brideFather,
      brideMother,
      groomNickname,
      groomFather,
      groomMother,
      story,
    ]) {
      if (!check.ok) {
        return errorResponse("validation_error", check.error, 400);
      }
    }

    if (
      !Array.isArray(rawEvents) ||
      rawEvents.length === 0 ||
      rawEvents.length > 6
    ) {
      return errorResponse(
        "validation_error",
        "Minimal 1 acara dan maksimal 6 acara wajib disertakan.",
        400,
      );
    }

    const sanitizedEvents: Array<Record<string, unknown>> = [];
    for (let i = 0; i < rawEvents.length; i += 1) {
      const ev = rawEvents[i];
      if (!isPlainObject(ev) || !hasOnlyAllowedKeys(ev, ALLOWED_EVENT_KEYS)) {
        return errorResponse(
          "validation_error",
          `Struktur acara ke-${i + 1} tidak valid.`,
          400,
        );
      }

      if (
        typeof ev.event_type !== "string" ||
        !ALLOWED_EVENT_TYPES.has(ev.event_type)
      ) {
        return errorResponse(
          "validation_error",
          `Jenis acara ke-${i + 1} tidak valid.`,
          400,
        );
      }

      if (
        typeof ev.event_date !== "string" ||
        !isValidCalendarDate(ev.event_date)
      ) {
        return errorResponse(
          "validation_error",
          `Tanggal acara ke-${i + 1} harus berformat YYYY-MM-DD yang valid.`,
          400,
        );
      }

      const startTime = parseOptionalStringField(
        ev.start_time,
        `Jam mulai acara ke-${i + 1}`,
        8,
      );
      const endTime = parseOptionalStringField(
        ev.end_time,
        `Jam selesai acara ke-${i + 1}`,
        8,
      );
      if (!startTime.ok) {
        return errorResponse("validation_error", startTime.error, 400);
      }
      if (!endTime.ok) {
        return errorResponse("validation_error", endTime.error, 400);
      }

      if (startTime.value && !TIME_REGEX.test(startTime.value)) {
        return errorResponse(
          "validation_error",
          `Format jam mulai acara ke-${i + 1} harus HH:MM atau HH:MM:SS.`,
          400,
        );
      }
      if (endTime.value && !TIME_REGEX.test(endTime.value)) {
        return errorResponse(
          "validation_error",
          `Format jam selesai acara ke-${i + 1} harus HH:MM atau HH:MM:SS.`,
          400,
        );
      }
      if (
        startTime.value &&
        endTime.value &&
        endTime.value.slice(0, 5) <= startTime.value.slice(0, 5)
      ) {
        return errorResponse(
          "validation_error",
          `Jam selesai acara ke-${i + 1} harus lebih akhir daripada jam mulai.`,
          400,
        );
      }

      const tzCheck = parseOptionalStringField(
        ev.timezone ?? "Asia/Jakarta",
        `Zona waktu acara ke-${i + 1}`,
        64,
      );
      if (
        !tzCheck.ok ||
        !tzCheck.value ||
        !isValidIanaTimezone(tzCheck.value)
      ) {
        return errorResponse(
          "validation_error",
          `Zona waktu acara ke-${i + 1} tidak valid.`,
          400,
        );
      }

      const mapsUrlCheck = parseOptionalStringField(
        ev.maps_url,
        `Tautan Google Maps acara ke-${i + 1}`,
        500,
      );
      if (!mapsUrlCheck.ok) {
        return errorResponse("validation_error", mapsUrlCheck.error, 400);
      }
      if (mapsUrlCheck.value && !isValidHttpUrl(mapsUrlCheck.value)) {
        return errorResponse(
          "validation_error",
          `Tautan Google Maps acara ke-${i + 1} harus URL http:// atau https:// yang valid.`,
          400,
        );
      }

      const eventName = parseOptionalStringField(
        ev.event_name,
        `Nama acara ke-${i + 1}`,
        120,
      );
      const venueName = parseOptionalStringField(
        ev.venue_name,
        `Nama tempat acara ke-${i + 1}`,
        200,
      );
      const fullAddress = parseOptionalStringField(
        ev.full_address,
        `Alamat lengkap acara ke-${i + 1}`,
        500,
      );
      const additionalInfo = parseOptionalStringField(
        ev.additional_info,
        `Informasi tambahan acara ke-${i + 1}`,
        500,
      );

      for (const fieldCheck of [
        eventName,
        venueName,
        fullAddress,
        additionalInfo,
      ]) {
        if (!fieldCheck.ok) {
          return errorResponse("validation_error", fieldCheck.error, 400);
        }
      }

      sanitizedEvents.push({
        event_type: ev.event_type,
        event_name: eventName.value,
        event_date: ev.event_date,
        start_time: startTime.value,
        end_time: endTime.value,
        timezone: tzCheck.value,
        venue_name: venueName.value,
        full_address: fullAddress.value,
        maps_url: mapsUrlCheck.value,
        additional_info: additionalInfo.value,
      });
    }

    const openingText = parseOptionalStringField(
      rawContent.opening_text,
      "Kata pembuka",
      2000,
    );
    const quoteText = parseOptionalStringField(
      rawContent.quote_text,
      "Kutipan",
      2000,
    );
    const closingText = parseOptionalStringField(
      rawContent.closing_text,
      "Kata penutup",
      2000,
    );

    for (const check of [openingText, quoteText, closingText]) {
      if (!check.ok) {
        return errorResponse("validation_error", check.error, 400);
      }
    }

    const hasGiftPayload = Object.prototype.hasOwnProperty.call(rawContent, "gift");
    let sanitizedGift: Record<string, string> | null = null;
    if (hasGiftPayload && rawContent.gift !== null && rawContent.gift !== undefined) {
      if (
        !isPlainObject(rawContent.gift) ||
        !hasOnlyAllowedKeys(rawContent.gift, ALLOWED_GIFT_KEYS)
      ) {
        return errorResponse(
          "validation_error",
          "Format data hadiah digital tidak valid.",
          400,
        );
      }

      const rawGift = rawContent.gift;
      const bankName = parseOptionalStringField(rawGift.bank_name, "Nama bank / e-wallet", 80);
      const accountNumber = parseOptionalStringField(rawGift.account_number, "Nomor rekening / e-wallet", 60);
      const accountHolder = parseOptionalStringField(rawGift.account_holder, "Atas nama rekening", 120);
      const giftAddress = parseOptionalStringField(rawGift.gift_address, "Alamat kirim kado", 500);
      const giftMapsUrl = parseOptionalStringField(rawGift.gift_maps_url, "Link Google Maps alamat kado", 500);

      for (const check of [bankName, accountNumber, accountHolder, giftAddress, giftMapsUrl]) {
        if (!check.ok) {
          return errorResponse("validation_error", check.error, 400);
        }
      }

      if (giftMapsUrl.value && !isValidHttpUrl(giftMapsUrl.value)) {
        return errorResponse(
          "validation_error",
          "Link Google Maps alamat kado harus diawali http:// atau https://.",
          400,
        );
      }

      const nextGift: Record<string, string> = {};
      if (bankName.value) nextGift.bank_name = bankName.value;
      if (accountNumber.value) nextGift.account_number = accountNumber.value;
      if (accountHolder.value) nextGift.account_holder = accountHolder.value;
      if (giftAddress.value) nextGift.gift_address = giftAddress.value;
      if (giftMapsUrl.value) nextGift.gift_maps_url = giftMapsUrl.value;

      if (Object.keys(nextGift).length > 0) {
        sanitizedGift = nextGift;
      }
    }

    const hasStoryItemsPayload = Object.prototype.hasOwnProperty.call(rawContent, "story_items");
    let sanitizedStoryItems: Array<Record<string, string>> | null = null;
    if (hasStoryItemsPayload && rawContent.story_items !== null && rawContent.story_items !== undefined) {
      if (!Array.isArray(rawContent.story_items) || rawContent.story_items.length > 12) {
        return errorResponse(
          "validation_error",
          "Timeline kisah cinta maksimal 12 momen dan harus berupa daftar.",
          400,
        );
      }

      const nextStories: Array<Record<string, string>> = [];
      for (const rawItem of rawContent.story_items) {
        if (!isPlainObject(rawItem) || !hasOnlyAllowedKeys(rawItem, ALLOWED_STORY_ITEM_KEYS)) {
          return errorResponse(
            "validation_error",
            "Format item timeline kisah cinta tidak valid.",
            400,
          );
        }
        const yearCheck = parseOptionalStringField(rawItem.year, "Tahun kisah cinta", 40);
        const labelCheck = parseOptionalStringField(rawItem.label, "Label bab kisah cinta", 40);
        const titleCheck = parseOptionalStringField(rawItem.title, "Judul kisah cinta", 120);
        const descCheck = parseOptionalStringField(rawItem.description, "Deskripsi kisah cinta", 1000);
        for (const c of [yearCheck, labelCheck, titleCheck, descCheck]) {
          if (!c.ok) return errorResponse("validation_error", c.error, 400);
        }
        if (!titleCheck.value && !descCheck.value) continue;
        const cleanItem: Record<string, string> = {
          year: yearCheck.value || "Kisah Kami",
          title: titleCheck.value || "Momen Spesial",
          description: descCheck.value || "",
        };
        if (labelCheck.value) cleanItem.label = labelCheck.value;
        nextStories.push(cleanItem);
      }
      if (nextStories.length > 0) {
        sanitizedStoryItems = nextStories;
      }
    }

    const hasFamilyInfoPayload = Object.prototype.hasOwnProperty.call(rawContent, "family_info");
    let sanitizedFamilyInfo: Record<string, string> | null = null;
    if (hasFamilyInfoPayload && rawContent.family_info !== null && rawContent.family_info !== undefined) {
      if (
        !isPlainObject(rawContent.family_info) ||
        !hasOnlyAllowedKeys(rawContent.family_info, ALLOWED_FAMILY_INFO_KEYS)
      ) {
        return errorResponse(
          "validation_error",
          "Format informasi keluarga tidak valid.",
          400,
        );
      }

      const rawFam = rawContent.family_info;
      const nextFam: Record<string, string> = {};

      for (const side of ["bride", "groom"] as const) {
        const genderKey = `${side}_gender`;
        const orderKey = `${side}_child_order`;
        const customKey = `${side}_child_order_custom`;
        const textKey = `${side}_child_order_text`;
        const igKey = `${side}_instagram`;

        if (rawFam[genderKey] !== undefined && rawFam[genderKey] !== null) {
          if (typeof rawFam[genderKey] !== "string" || !ALLOWED_GENDERS.has(rawFam[genderKey])) {
            return errorResponse("validation_error", "Pilihan jenis kelamin tidak valid.", 400);
          }
          nextFam[genderKey] = rawFam[genderKey];
        }

        if (rawFam[orderKey] !== undefined && rawFam[orderKey] !== null) {
          if (typeof rawFam[orderKey] !== "string" || !ALLOWED_CHILD_ORDERS.has(rawFam[orderKey])) {
            return errorResponse("validation_error", "Pilihan urutan anak tidak valid.", 400);
          }
          nextFam[orderKey] = rawFam[orderKey];
        }

        const customCheck = parseOptionalStringField(rawFam[customKey], "Teks urutan anak kustom", 80);
        const textCheck = parseOptionalStringField(rawFam[textKey], "Teks urutan anak", 80);
        const igCheck = parseOptionalStringField(rawFam[igKey], "Username Instagram", 80);
        for (const c of [customCheck, textCheck, igCheck]) {
          if (!c.ok) return errorResponse("validation_error", c.error, 400);
        }
        if (customCheck.value) nextFam[customKey] = customCheck.value;
        if (textCheck.value !== null) {
          nextFam[textKey] = textCheck.value;
        } else if (nextFam[orderKey] === "hidden") {
          nextFam[textKey] = "";
        }
        if (igCheck.value) {
          const cleanedIg = igCheck.value
            .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
            .split(/[?#]/)[0]
            .replace(/\/+$/, "")
            .trim();
          if (cleanedIg) {
            nextFam[igKey] = cleanedIg.startsWith("@") ? cleanedIg : `@${cleanedIg}`;
          }
        }
      }

      if (Object.keys(nextFam).length > 0) {
        sanitizedFamilyInfo = nextFam;
      }
    }

    const hasExtrasPayload = Object.prototype.hasOwnProperty.call(rawContent, "extras");
    let sanitizedExtras: Record<string, string> | null = null;
    if (hasExtrasPayload && rawContent.extras !== null && rawContent.extras !== undefined) {
      if (
        !isPlainObject(rawContent.extras) ||
        !hasOnlyAllowedKeys(rawContent.extras, ALLOWED_EXTRAS_KEYS)
      ) {
        return errorResponse(
          "validation_error",
          "Format informasi tambahan undangan tidak valid.",
          400,
        );
      }

      const rawEx = rawContent.extras;
      const rsvpCheck = parseOptionalStringField(rawEx.rsvp_deadline, "Batas waktu RSVP", 100);
      const hashtagCheck = parseOptionalStringField(rawEx.hashtag, "Hashtag pernikahan", 80);
      const greetingCheck = parseOptionalStringField(rawEx.intro_greeting, "Salam pembuka", 160);
      const translationCheck = parseOptionalStringField(
        rawEx.intro_quote_translation,
        "Arti / terjemahan kutipan",
        600,
      );
      for (const c of [rsvpCheck, hashtagCheck, greetingCheck, translationCheck]) {
        if (!c.ok) return errorResponse("validation_error", c.error, 400);
      }

      const nextExtras: Record<string, string> = {};
      if (rsvpCheck.value) nextExtras.rsvp_deadline = rsvpCheck.value;
      if (hashtagCheck.value) {
        nextExtras.hashtag = hashtagCheck.value.startsWith("#")
          ? hashtagCheck.value
          : `#${hashtagCheck.value}`;
      }
      if (greetingCheck.value) nextExtras.intro_greeting = greetingCheck.value;
      if (translationCheck.value) nextExtras.intro_quote_translation = translationCheck.value;

      if (Object.keys(nextExtras).length > 0) {
        sanitizedExtras = nextExtras;
      }
    }

    // Eksekusi penyimpanan atomik melalui PostgreSQL RPC (1 transaksi ACID)
    const { data: submitRaw, error: submitErr } = await adminClient.rpc(
      "submit_customer_form",
      {
        p_token_hash: ctx.tokenHash,
        p_expected_order_id: ctx.orderId,
        p_couple: {
          bride_full_name: brideFull.value,
          bride_nickname: brideNickname.value,
          bride_father_name: brideFather.value,
          bride_mother_name: brideMother.value,
          groom_full_name: groomFull.value,
          groom_nickname: groomNickname.value,
          groom_father_name: groomFather.value,
          groom_mother_name: groomMother.value,
          story: story.value,
        },
        p_events: sanitizedEvents,
        p_invitation_content: {
          opening_text: openingText.value,
          quote_text: quoteText.value,
          closing_text: closingText.value,
        },
      },
    );

    if (
      submitErr ||
      !isPlainObject(submitRaw) ||
      typeof submitRaw.ok !== "boolean"
    ) {
      return errorResponse(
        "internal_error",
        "Gagal menyimpan data formulir secara atomik. Silakan coba lagi.",
        500,
      );
    }

    if (submitRaw.ok !== true) {
      const mapped = mapRpcErrorCode(submitRaw.code);
      const safeErrorMessage =
        mapped.code !== "internal_error" && typeof submitRaw.error === "string"
          ? submitRaw.error
          : "Gagal memproses pengiriman formulir.";
      return errorResponse(
        mapped.code,
        safeErrorMessage,
        mapped.status,
      );
    }

    if (
      hasGiftPayload ||
      hasStoryItemsPayload ||
      hasFamilyInfoPayload ||
      hasExtrasPayload
    ) {
      const { data: existingContentRow, error: readContentErr } = await adminClient
        .from("invitation_content")
        .select("content")
        .eq("order_id", ctx.orderId)
        .maybeSingle();

      if (readContentErr) {
        return errorResponse(
          "internal_error",
          "Data utama tersimpan, tetapi gagal memperbarui konten tambahan.",
          500,
        );
      }

      const baseContent = isPlainObject(existingContentRow?.content)
        ? { ...existingContentRow.content }
        : {};
      if (hasGiftPayload) {
        if (sanitizedGift) baseContent.gift = sanitizedGift;
        else delete baseContent.gift;
      }
      if (hasStoryItemsPayload) {
        if (sanitizedStoryItems) baseContent.story_items = sanitizedStoryItems;
        else delete baseContent.story_items;
      }
      if (hasFamilyInfoPayload) {
        if (sanitizedFamilyInfo) baseContent.family_info = sanitizedFamilyInfo;
        else delete baseContent.family_info;
      }
      if (hasExtrasPayload) {
        if (sanitizedExtras) baseContent.extras = sanitizedExtras;
        else delete baseContent.extras;
      }

      const { error: updateContentErr } = await adminClient
        .from("invitation_content")
        .update({ content: baseContent })
        .eq("order_id", ctx.orderId);

      if (updateContentErr) {
        return errorResponse(
          "internal_error",
          "Data utama tersimpan, tetapi gagal menyimpan konten tambahan undangan.",
          500,
        );
      }
    }

    return successResponse({
      message: "Data formulir undangan berhasil disimpan.",
    });
  } catch {
    return errorResponse(
      "validation_error",
      "Permintaan tidak dapat diproses.",
      400,
    );
  }
});
