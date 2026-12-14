import { supabase } from "./supabase";
import type { GalleryItemWithUrl, PhotoRole } from "../types/customer";
import {
  canOrderCreateFormLink,
  isValidRawFormToken,
  type CustomerFormSessionResponse,
  type CustomerFormSubmitPayload,
  type CustomerTokenErrorCode,
  type FormTokenSummary,
  type GeneratedFormLinkResult,
} from "../types/formToken";
import { isValidUuid, type OrderRecord } from "../types/order";

const FORM_TOKEN_SAFE_COLUMNS =
  "id, order_id, expires_at, used_at, revoked_at, created_at";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/* ==================== ADMIN TOKEN MANAGEMENT ==================== */

export async function listFormTokensByOrderId(
  orderId: string,
): Promise<FormTokenSummary[]> {
  if (!isValidUuid(orderId)) return [];

  const { data, error } = await supabase
    .from("form_tokens")
    .select(FORM_TOKEN_SAFE_COLUMNS)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(
      "Gagal memuat riwayat tautan formulir. Pastikan sesi admin masih aktif.",
    );
  }

  return (data ?? []) as FormTokenSummary[];
}

export async function revokeActiveFormTokens(orderId: string): Promise<void> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { error } = await supabase
    .from("form_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("order_id", orderId)
    .is("used_at", null)
    .is("revoked_at", null);

  if (error) {
    throw new Error("Gagal mencabut tautan formulir sebelumnya.");
  }
}

interface CreateCustomerFormEdgeResponse {
  success?: boolean;
  token?: string;
  expires_at?: string;
  error?: string;
}

function sanitizeInvokeDetail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasSensitiveOrTechnicalLeak =
    /\b(postgres|postgrest|pgrst\d*|sqlstate|syntax error|stack|traceback|select\s+|insert\s+|update\s+|delete\s+|admin_profiles|form_tokens|service_role|token_hash|sb_secret_|eyJ[A-Za-z0-9_-]{10,})\b/i.test(
      trimmed,
    ) || /[0-9a-f]{64}/i.test(trimmed);

  if (hasSensitiveOrTechnicalLeak) {
    return null;
  }

  return trimmed;
}

async function formatCreateCustomerFormError(
  error: unknown,
  fallbackResponse?: Response,
): Promise<string> {
  const errRecord =
    error && typeof error === "object"
      ? (error as { name?: unknown; context?: unknown })
      : null;

  const responseObj =
    errRecord?.context instanceof Response
      ? errRecord.context
      : fallbackResponse instanceof Response
        ? fallbackResponse
        : null;

  if (responseObj) {
    const status = responseObj.status;
    let bodyError: string | null = null;
    try {
      const parsed = (await responseObj.clone().json()) as Record<
        string,
        unknown
      > | null;
      if (parsed && typeof parsed === "object") {
        bodyError =
          sanitizeInvokeDetail(parsed.error) ??
          sanitizeInvokeDetail(parsed.message);
      }
    } catch {
      bodyError = null;
    }

    if (status === 401) {
      return bodyError
        ? `Autentikasi gagal (HTTP 401: ${bodyError}). Silakan keluar dan masuk ulang ke Studio lalu coba lagi.`
        : "Autentikasi gagal atau sesi login tidak diterima (HTTP 401). Silakan masuk ulang lalu coba lagi.";
    }
    if (status === 403) {
      return "Akses ditolak (HTTP 403). Akun tidak memiliki izin admin untuk membuat tautan formulir.";
    }
    if (status === 404) {
      if (bodyError && bodyError.toLowerCase().includes("order")) {
        return "Data pesanan tidak ditemukan di server (HTTP 404).";
      }
      return "Layanan pembuat tautan formulir tidak ditemukan di server (HTTP 404).";
    }
    if (status === 400) {
      return bodyError
        ? `Permintaan tidak valid (HTTP 400: ${bodyError}).`
        : "Permintaan pembuatan tautan tidak valid (HTTP 400).";
    }
    if (status >= 500) {
      return bodyError
        ? `Gangguan server layanan pembuat formulir (HTTP ${status}: ${bodyError}).`
        : `Terjadi gangguan pada server layanan pembuat formulir (HTTP ${status}).`;
    }
    return bodyError
      ? `Gagal membuat tautan formulir (HTTP ${status}: ${bodyError}).`
      : `Gagal membuat tautan formulir (HTTP ${status}).`;
  }

  if (errRecord?.name === "FunctionsFetchError") {
    return "Tidak dapat terhubung ke server Supabase. Periksa koneksi internet Anda lalu coba lagi.";
  }

  if (errRecord?.name === "FunctionsRelayError") {
    return "Gateway Supabase gagal meneruskan permintaan ke layanan pembuat formulir. Silakan coba lagi.";
  }

  return "Gagal memanggil layanan pembuat formulir. Silakan coba kembali.";
}

export async function createCustomerFormLink(
  order: OrderRecord,
): Promise<GeneratedFormLinkResult> {
  const eligibility = canOrderCreateFormLink(order);
  if (!eligibility.allowed) {
    throw new Error(
      eligibility.reason ??
        "Pesanan belum memenuhi syarat pembuatan tautan formulir.",
    );
  }

  // Cabut token aktif sebelumnya terlebih dahulu agar hanya satu tautan terbaru yang berlaku.
  await revokeActiveFormTokens(order.id);

  const { data, error, response } =
    await supabase.functions.invoke<CreateCustomerFormEdgeResponse>(
      "create-customer-form",
      {
        body: { order_id: order.id },
      },
    );

  if (error) {
    const detailedMessage = await formatCreateCustomerFormError(
      error,
      response,
    );
    throw new Error(detailedMessage);
  }

  if (!data?.success || !data.token || !data.expires_at) {
    throw new Error(
      data?.error ?? "Server tidak mengembalikan tautan formulir yang valid.",
    );
  }

  let orderUpdated = false;
  if (order.order_status === "new") {
    const { error: statusError } = await supabase
      .from("orders")
      .update({ order_status: "awaiting_customer_data" })
      .eq("id", order.id);

    if (!statusError) {
      orderUpdated = true;
    }
  }

  const url = `${window.location.origin}/form/${data.token}`;

  return {
    token: data.token,
    expiresAt: data.expires_at,
    url,
    orderUpdated,
  };
}

/* ==================== PUBLIC CUSTOMER FORM ENDPOINT ==================== */

export interface CustomerTokenErrorDetails {
  metadataDeleted?: boolean;
  storageCleanupPending?: boolean;
  currentCount?: number;
  maxCount?: number;
}

export class CustomerTokenError extends Error {
  readonly code: CustomerTokenErrorCode;
  readonly metadataDeleted: boolean;
  readonly storageCleanupPending: boolean;
  readonly currentCount?: number;
  readonly maxCount?: number;

  constructor(
    code: CustomerTokenErrorCode,
    message: string,
    details: CustomerTokenErrorDetails = {},
  ) {
    super(message);
    this.name = "CustomerTokenError";
    this.code = code;
    this.metadataDeleted = details.metadataDeleted === true;
    this.storageCleanupPending = details.storageCleanupPending === true;
    this.currentCount = details.currentCount;
    this.maxCount = details.maxCount;
  }
}

function getCustomerFormEndpoint(): string {
  const base = SUPABASE_URL.replace(/\/+$/, "");
  return `${base}/functions/v1/customer-form`;
}

export function mapErrorCode(
  rawCode: unknown,
  status: number,
): CustomerTokenErrorCode {
  switch (rawCode) {
    case "invalid_token":
    case "invalid":
      return "invalid";
    case "expired_token":
    case "expired":
      return "expired";
    case "used_token":
    case "used":
      return "used";
    case "revoked_token":
    case "revoked":
      return "revoked";
    case "order_unavailable":
    case "unavailable":
      return "unavailable";
    case "gallery_limit_reached":
    case "gallery_limit":
      return "gallery_limit";
    case "payload_too_large":
      return "payload_too_large";
    case "validation_error":
      return "validation_error";
    case "internal_error":
      return "internal_error";
    default:
      break;
  }

  if (status === 413) return "payload_too_large";
  if (status === 410) return "expired";
  // Jangan memetakan HTTP 409 tanpa kode spesifik menjadi "used",
  // karena 409 juga dipakai oleh gallery_limit_reached.
  if (status === 409 || status === 400 || status === 415 || status === 405 || status === 422) {
    return "validation_error";
  }
  if (status === 401 || status === 404) return "invalid";
  if (status === 403) return "unavailable";
  if (status >= 500) return "internal_error";
  return "unavailable";
}

function getDefaultErrorMessageForCode(code: CustomerTokenErrorCode): string {
  switch (code) {
    case "invalid":
      return "Tautan formulir tidak valid.";
    case "expired":
      return "Tautan formulir sudah kedaluwarsa.";
    case "used":
      return "Formulir ini sudah pernah dikirim.";
    case "revoked":
      return "Tautan formulir telah dicabut oleh admin.";
    case "unavailable":
      return "Pesanan sudah tidak tersedia untuk pengisian formulir.";
    case "gallery_limit":
      return "Maksimal 12 foto per pesanan telah tercapai.";
    case "payload_too_large":
      return "Ukuran permintaan terlalu besar. Pastikan ukuran foto maksimal 5 MB.";
    case "validation_error":
      return "Data yang diisi tidak valid. Mohon periksa kembali isian Anda.";
    case "internal_error":
      return "Terjadi gangguan pada server. Silakan coba kembali beberapa saat lagi.";
  }
}

function sanitizeBackendErrorMessage(
  rawMessage: unknown,
  code: CustomerTokenErrorCode,
  status: number,
): string {
  if (typeof rawMessage !== "string") {
    return status === 404 && code === "invalid"
      ? "Layanan atau tautan formulir tidak ditemukan."
      : getDefaultErrorMessageForCode(code);
  }

  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return getDefaultErrorMessageForCode(code);
  }

  // Hindari menampilkan detail teknis SQL, stack trace, atau token mentah jika muncul tak terduga
  const looksTechnical =
    /\b(postgres|postgrest|pgrst\d*|sqlstate|syntax error|traceback|stack|service_role|token_hash)\b/i.test(
      trimmed,
    ) || /[0-9a-f]{64}/i.test(trimmed);

  if (looksTechnical) {
    return getDefaultErrorMessageForCode(code);
  }

  return trimmed;
}

async function parseCustomerEndpointJson<T>(res: Response): Promise<T> {
  let body: Record<string, unknown> | null = null;
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    body = null;
  }

  if (!res.ok || body?.ok === false) {
    const code = mapErrorCode(body?.code, res.status);
    const msg = sanitizeBackendErrorMessage(body?.error, code, res.status);
    throw new CustomerTokenError(code, msg, {
      metadataDeleted: body?.metadata_deleted === true,
      storageCleanupPending: body?.storage_cleanup_pending === true,
      currentCount:
        typeof body?.current_count === "number"
          ? body.current_count
          : undefined,
      maxCount:
        typeof body?.max_count === "number" ? body.max_count : undefined,
    });
  }

  if (!body || body.ok !== true) {
    throw new CustomerTokenError(
      "internal_error",
      "Respons server tidak valid.",
    );
  }

  return body as T;
}

export async function fetchCustomerFormSession(
  token: string,
): Promise<CustomerFormSessionResponse> {
  const normalized = token.trim();
  if (!isValidRawFormToken(normalized)) {
    throw new CustomerTokenError(
      "invalid",
      "Tautan formulir tidak valid atau format token rusak.",
    );
  }

  let response: Response;
  try {
    response = await fetch(getCustomerFormEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "inspect",
        token: normalized,
      }),
    });
  } catch {
    throw new CustomerTokenError(
      "unavailable",
      "Tidak dapat terhubung ke layanan formulir. Periksa koneksi internet Anda atau pastikan Edge Function customer-form telah di-deploy.",
    );
  }

  return parseCustomerEndpointJson<CustomerFormSessionResponse>(response);
}

export async function uploadCustomerGalleryPhoto(params: {
  token: string;
  file: File;
  displayFile?: File | null;
  thumbFile?: File | null;
  caption: string | null;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
  photoRole?: PhotoRole;
}): Promise<GalleryItemWithUrl> {
  const normalized = params.token.trim();
  if (!isValidRawFormToken(normalized)) {
    throw new CustomerTokenError("invalid", "Token formulir tidak valid.");
  }

  const formData = new FormData();
  formData.append("action", "upload-gallery");
  formData.append("token", normalized);
  formData.append("file", params.file);
  if (params.displayFile) formData.append("display_file", params.displayFile);
  if (params.thumbFile) formData.append("thumb_file", params.thumbFile);
  if (params.caption) formData.append("caption", params.caption);
  if (params.altText) formData.append("alt_text", params.altText);
  formData.append("display_order", String(params.displayOrder));
  formData.append("is_cover", params.isCover ? "true" : "false");
  if (params.photoRole) formData.append("photo_role", params.photoRole);

  let response: Response;
  try {
    response = await fetch(getCustomerFormEndpoint(), {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
      },
      body: formData,
    });
  } catch {
    throw new CustomerTokenError(
      "internal_error",
      "Gagal terhubung ke server saat mengunggah foto. Silakan coba lagi.",
    );
  }

  const result = await parseCustomerEndpointJson<{
    ok: true;
    photo: GalleryItemWithUrl;
  }>(response);
  return result.photo;
}

export async function updateCustomerGalleryPhotoRole(params: {
  token: string;
  galleryId: string;
  photoRole: PhotoRole;
}): Promise<GalleryItemWithUrl> {
  const normalized = params.token.trim();
  if (!isValidRawFormToken(normalized)) {
    throw new CustomerTokenError("invalid", "Token formulir tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(getCustomerFormEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "update-gallery-role",
        token: normalized,
        gallery_id: params.galleryId,
        photo_role: params.photoRole,
      }),
    });
  } catch {
    throw new CustomerTokenError(
      "internal_error",
      "Gagal terhubung ke server saat mengubah lokasi foto.",
    );
  }

  const result = await parseCustomerEndpointJson<{
    ok: true;
    photo: GalleryItemWithUrl;
  }>(response);
  return result.photo;
}

export async function deleteCustomerGalleryPhoto(
  token: string,
  galleryId: string,
): Promise<void> {
  const normalized = token.trim();
  if (!isValidRawFormToken(normalized)) {
    throw new CustomerTokenError("invalid", "Token formulir tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(getCustomerFormEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "delete-gallery",
        token: normalized,
        gallery_id: galleryId,
      }),
    });
  } catch {
    throw new CustomerTokenError(
      "internal_error",
      "Gagal terhubung ke server saat menghapus foto. Silakan coba lagi.",
    );
  }

  await parseCustomerEndpointJson<{ ok: true }>(response);
}

export async function submitCustomerForm(
  token: string,
  payload: CustomerFormSubmitPayload,
): Promise<{ ok: true }> {
  const normalized = token.trim();
  if (!isValidRawFormToken(normalized)) {
    throw new CustomerTokenError("invalid", "Token formulir tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(getCustomerFormEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "submit",
        token: normalized,
        payload,
      }),
    });
  } catch {
    throw new CustomerTokenError(
      "internal_error",
      "Gagal terhubung ke server saat mengirim data formulir. Periksa koneksi internet Anda dan coba kembali.",
    );
  }

  return parseCustomerEndpointJson<{ ok: true }>(response);
}
