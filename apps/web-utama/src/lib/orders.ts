import type { PostgrestError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import {
  isValidOrderStatus,
  isValidPaymentStatus,
  isValidTemplateSlug,
  isValidUuid,
  validateInvitationSlug,
  validateWhatsappInput,
  type CreateOrderInput,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
  type TemplateSlug,
  type UpdateOrderInput,
} from "../types/order";

const ORDER_COLUMNS =
  "id, order_code, customer_name, customer_whatsapp, template_slug, order_status, payment_status, invitation_slug, internal_notes, created_at, updated_at";

const ORDER_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export interface ListOrdersParams {
  search: string;
  orderStatus: OrderStatus | "all";
  paymentStatus: PaymentStatus | "all";
  templateSlug?: TemplateSlug | "all";
  page: number;
  pageSize: number;
}

export interface ListOrdersResult {
  orders: OrderRecord[];
  totalCount: number;
}

export function generateOrderCode(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  const randomBytes = new Uint8Array(4);
  crypto.getRandomValues(randomBytes);

  let suffix = "";
  for (let i = 0; i < randomBytes.length; i += 1) {
    suffix += ORDER_CODE_ALPHABET[randomBytes[i] % ORDER_CODE_ALPHABET.length];
  }

  return `TJ-${yyyy}${mm}${dd}-${suffix}`;
}

function mapSupabaseOrderError(error: PostgrestError): string {
  if (error.code === "42501" || error.code === "PGRST301") {
    return "Akses ditolak atau sesi admin telah berakhir. Silakan muat ulang atau login kembali.";
  }

  if (error.code === "23505") {
    return "Nomor pesanan atau slug undangan sudah terdaftar. Silakan coba lagi.";
  }

  if (error.code === "23514" || error.code === "22P02") {
    return "Data yang dikirim tidak sesuai ketentuan kolom database.";
  }

  return "Gagal memproses data pesanan ke server. Periksa koneksi Anda lalu coba kembali.";
}

function sanitizePostgrestSearch(raw: string): string {
  return raw.trim().replace(/[,()%*\\]/g, "");
}

export async function listOrders(
  params: ListOrdersParams,
): Promise<ListOrdersResult> {
  const safePage = Math.max(1, params.page);
  const safeSize = Math.max(1, params.pageSize);
  const from = (safePage - 1) * safeSize;
  const to = from + safeSize - 1;

  let query = supabase
    .from("orders")
    .select(ORDER_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (params.orderStatus !== "all") {
    query = query.eq("order_status", params.orderStatus);
  }

  if (params.paymentStatus !== "all") {
    query = query.eq("payment_status", params.paymentStatus);
  }

  if (params.templateSlug && params.templateSlug !== "all") {
    query = query.eq("template_slug", params.templateSlug);
  }

  const safeSearch = sanitizePostgrestSearch(params.search);
  if (safeSearch.length > 0) {
    query = query.or(
      `customer_name.ilike.%${safeSearch}%,order_code.ilike.%${safeSearch}%`,
    );
  }

  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(mapSupabaseOrderError(error));
  }

  return {
    orders: (data ?? []) as OrderRecord[],
    totalCount: count ?? 0,
  };
}

export async function getOrderById(id: string): Promise<OrderRecord | null> {
  if (!isValidUuid(id)) {
    return null;
  }

  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(mapSupabaseOrderError(error));
  }

  return (data as OrderRecord | null) ?? null;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const trimmedName = input.customer_name.trim();
  if (trimmedName.length < 2 || trimmedName.length > 120) {
    throw new Error("Nama pelanggan harus berisi 2 hingga 120 karakter.");
  }

  const whatsappCheck = validateWhatsappInput(input.customer_whatsapp);
  if (!whatsappCheck.valid) {
    throw new Error(whatsappCheck.message ?? "Nomor WhatsApp tidak valid.");
  }

  if (!isValidTemplateSlug(input.template_slug)) {
    throw new Error("Pilihan tema undangan tidak valid.");
  }

  if (!isValidOrderStatus(input.order_status)) {
    throw new Error("Status awal pesanan tidak valid.");
  }

  if (input.order_status === "published") {
    throw new Error(
      "Pesanan baru tidak dapat dibuat langsung dengan status Sudah Terbit.",
    );
  }

  if (!isValidPaymentStatus(input.payment_status)) {
    throw new Error("Status pembayaran tidak valid.");
  }

  const maxAttempts = 3;
  let lastError: PostgrestError | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const orderCode = generateOrderCode();
    const { data, error } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        customer_name: trimmedName,
        customer_whatsapp: whatsappCheck.normalized,
        template_slug: input.template_slug,
        order_status: input.order_status,
        payment_status: input.payment_status,
      })
      .select(ORDER_COLUMNS)
      .single();

    if (!error && data) {
      return data as OrderRecord;
    }

    if (error) {
      lastError = error;
      if (error.code === "23505" && attempt < maxAttempts - 1) {
        continue;
      }
      throw new Error(mapSupabaseOrderError(error));
    }
  }

  throw new Error(
    lastError
      ? mapSupabaseOrderError(lastError)
      : "Gagal membuat pesanan baru. Silakan coba lagi.",
  );
}

export async function updateOrder(
  id: string,
  input: UpdateOrderInput,
): Promise<OrderRecord> {
  if (!isValidUuid(id)) {
    throw new Error("ID pesanan tidak valid.");
  }

  if (!isValidOrderStatus(input.order_status)) {
    throw new Error("Status pesanan tidak sesuai ketentuan.");
  }

  if (!isValidPaymentStatus(input.payment_status)) {
    throw new Error("Status pembayaran tidak sesuai ketentuan.");
  }

  const trimmedNotes = input.internal_notes?.trim() ?? "";
  if (trimmedNotes.length > 2000) {
    throw new Error("Catatan internal maksimal 2000 karakter.");
  }

  if (input.order_status === "published") {
    const current = await getOrderById(id);
    if (!current) {
      throw new Error("Pesanan tidak ditemukan atau Anda tidak memiliki akses.");
    }
    if (current.order_status !== "published") {
      throw new Error(
        "Penerbitan undangan harus dilakukan melalui tombol Terbitkan Undangan (publishOrder).",
      );
    }
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      order_status: input.order_status,
      payment_status: input.payment_status,
      internal_notes: trimmedNotes.length > 0 ? trimmedNotes : null,
    })
    .eq("id", id)
    .select(ORDER_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(mapSupabaseOrderError(error));
  }

  if (!data) {
    throw new Error("Pesanan tidak ditemukan atau Anda tidak memiliki akses.");
  }

  return data as OrderRecord;
}

/**
 * Menyimpan slug undangan publik (atau menghapusnya bila null).
 * Keunikan dijamin oleh unique index `orders_invitation_slug_key` di database.
 */
export async function updateInvitationSlug(
  id: string,
  slug: string | null,
): Promise<OrderRecord> {
  if (!isValidUuid(id)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const cleaned = slug === null ? null : slug.trim();
  if (cleaned !== null) {
    const check = validateInvitationSlug(cleaned);
    if (!check.valid) {
      throw new Error(check.message ?? "Slug tidak valid.");
    }
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ invitation_slug: cleaned })
    .eq("id", id)
    .select(ORDER_COLUMNS)
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Slug ini sudah dipakai pesanan lain. Pilih slug yang berbeda.");
    }
    throw new Error(mapSupabaseOrderError(error));
  }

  if (!data) {
    throw new Error("Pesanan tidak ditemukan atau Anda tidak memiliki akses.");
  }

  return data as OrderRecord;
}

/**
 * Menerbitkan undangan: mengubah order_status menjadi `published`.
 * Syarat (slug terisi, bukan dibatalkan) diperiksa lagi di sini selain di UI.
 */
export async function publishOrder(id: string): Promise<OrderRecord> {
  if (!isValidUuid(id)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const current = await getOrderById(id);
  if (!current) {
    throw new Error("Pesanan tidak ditemukan atau Anda tidak memiliki akses.");
  }
  if (current.order_status === "cancelled") {
    throw new Error("Pesanan yang dibatalkan tidak dapat diterbitkan.");
  }
  if (!current.invitation_slug) {
    throw new Error("Isi dan simpan slug undangan terlebih dahulu sebelum menerbitkan.");
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ order_status: "published" })
    .eq("id", id)
    .select(ORDER_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(mapSupabaseOrderError(error));
  }
  if (!data) {
    throw new Error("Pesanan tidak ditemukan atau Anda tidak memiliki akses.");
  }

  return data as OrderRecord;
}
