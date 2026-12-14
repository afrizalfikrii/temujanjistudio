export const TEMPLATE_SLUGS = [
  "classique",
  "prestige",
  "verdant",
  "tendre",
  "monograph",
  "pusaka",
] as const;

export type TemplateSlug = (typeof TEMPLATE_SLUGS)[number];

export const ORDER_STATUSES = [
  "new",
  "awaiting_customer_data",
  "data_review",
  "in_progress",
  "published",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "unpaid",
  "pending",
  "paid",
  "refunded",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface OrderRecord {
  id: string;
  order_code: string | null;
  customer_name: string;
  customer_whatsapp: string;
  template_slug: TemplateSlug;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  invitation_slug: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_whatsapp: string;
  template_slug: TemplateSlug;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
}

export interface UpdateOrderInput {
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  internal_notes: string | null;
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  subtitle?: string;
}

export const TEMPLATE_OPTIONS: SelectOption<TemplateSlug>[] = [
  { value: "classique", label: "CLASSIQUE", subtitle: "Modern Classic" },
  { value: "prestige", label: "PRESTIGE", subtitle: "Luxury Classic" },
  { value: "verdant", label: "VERDANT", subtitle: "Botanical Minimalist" },
  { value: "tendre", label: "TENDRE", subtitle: "Korean Romance" },
  { value: "monograph", label: "MONOGRAPH", subtitle: "Modern Editorial" },
  { value: "pusaka", label: "PUSAKA", subtitle: "Contemporary Javanese" },
];

export const ORDER_STATUS_OPTIONS: SelectOption<OrderStatus>[] = [
  { value: "new", label: "Pesanan Baru" },
  { value: "awaiting_customer_data", label: "Menunggu Data Pelanggan" },
  { value: "data_review", label: "Pemeriksaan Data" },
  { value: "in_progress", label: "Sedang Dikerjakan" },
  { value: "published", label: "Sudah Terbit" },
  { value: "cancelled", label: "Dibatalkan" },
];

export const PAYMENT_STATUS_OPTIONS: SelectOption<PaymentStatus>[] = [
  { value: "unpaid", label: "Belum Dibayar" },
  { value: "pending", label: "Menunggu Konfirmasi" },
  { value: "paid", label: "Lunas" },
  { value: "refunded", label: "Dikembalikan" },
];

export const TEMPLATE_LABEL_MAP: Record<TemplateSlug, string> = {
  classique: "CLASSIQUE",
  prestige: "PRESTIGE",
  verdant: "VERDANT",
  tendre: "TENDRE",
  monograph: "MONOGRAPH",
  pusaka: "PUSAKA",
};

export const ORDER_STATUS_LABEL_MAP: Record<OrderStatus, string> = {
  new: "Pesanan Baru",
  awaiting_customer_data: "Menunggu Data Pelanggan",
  data_review: "Pemeriksaan Data",
  in_progress: "Sedang Dikerjakan",
  published: "Sudah Terbit",
  cancelled: "Dibatalkan",
};

export const PAYMENT_STATUS_LABEL_MAP: Record<PaymentStatus, string> = {
  unpaid: "Belum Dibayar",
  pending: "Menunggu Konfirmasi",
  paid: "Lunas",
  refunded: "Dikembalikan",
};

export function isValidTemplateSlug(value: string): value is TemplateSlug {
  return (TEMPLATE_SLUGS as readonly string[]).includes(value);
}

export function isValidOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isValidPaymentStatus(value: string): value is PaymentStatus {
  return (PAYMENT_STATUSES as readonly string[]).includes(value);
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_PATTERN.test(value.trim());
}

/**
 * Membersihkan format input nomor WhatsApp ke digit saja dengan awalan 62 bila diawali 0.
 */
export function normalizeWhatsapp(raw: string): string {
  const digitsOnly = raw.replace(/[^\d]/g, "");
  if (digitsOnly.startsWith("0")) {
    return `62${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}

export function validateWhatsappInput(raw: string): {
  valid: boolean;
  normalized: string;
  message?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: "",
      message: "Nomor WhatsApp wajib diisi.",
    };
  }

  const normalized = normalizeWhatsapp(trimmed);
  if (normalized.length < 9 || normalized.length > 15) {
    return {
      valid: false,
      normalized,
      message: "Nomor WhatsApp harus berisi 9 hingga 15 digit yang valid.",
    };
  }

  return { valid: true, normalized };
}

export function formatOrderDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

/* ------------------------------------------------------------------ */
/* Slug undangan publik (contoh: /classique/rina-dimas)                */
/* ------------------------------------------------------------------ */

export const INVITATION_SLUG_MIN_LENGTH = 3;
export const INVITATION_SLUG_MAX_LENGTH = 60;

/** Slug yang tidak boleh dipakai karena bentrok dengan rute aplikasi. */
export const RESERVED_INVITATION_SLUGS: readonly string[] = [
  ...TEMPLATE_SLUGS,
  "studio",
  "form",
  "kelola",
  "admin",
  "api",
  "login",
  "assets",
  "demo",
];

export const PUBLIC_SITE_ORIGIN = "https://temujanjistudio.vercel.app";

export function getPublicSiteBaseUrl(): string {
  const configured = import.meta.env.VITE_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    return window.location.origin;
  }
  return PUBLIC_SITE_ORIGIN;
}

export function buildPublicInvitationUrl(
  invitationSlug: string,
  guestName?: string | null,
): string {
  const cleanSlug = invitationSlug.trim().replace(/^\/+|\/+$/g, "");
  const base = `${getPublicSiteBaseUrl()}/${cleanSlug}`;
  const trimmedGuest = guestName?.trim();
  return trimmedGuest ? `${base}?to=${encodeURIComponent(trimmedGuest)}` : base;
}

const INVITATION_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Mengubah teks bebas menjadi potongan slug (huruf kecil, angka, tanda hubung). */
export function slugifyText(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Membuat saran slug dari dua nama panggilan, misalnya "rina-dimas". */
export function buildInvitationSlugSuggestion(
  brideName: string,
  groomName: string,
): string {
  const combined = [slugifyText(brideName), slugifyText(groomName)]
    .filter(Boolean)
    .join("-");
  return combined.slice(0, INVITATION_SLUG_MAX_LENGTH).replace(/-+$/g, "");
}

export function validateInvitationSlug(raw: string): {
  valid: boolean;
  message?: string;
} {
  const value = raw.trim();
  if (value.length < INVITATION_SLUG_MIN_LENGTH) {
    return {
      valid: false,
      message: `Slug minimal ${INVITATION_SLUG_MIN_LENGTH} karakter.`,
    };
  }
  if (value.length > INVITATION_SLUG_MAX_LENGTH) {
    return {
      valid: false,
      message: `Slug maksimal ${INVITATION_SLUG_MAX_LENGTH} karakter.`,
    };
  }
  if (!INVITATION_SLUG_PATTERN.test(value)) {
    return {
      valid: false,
      message:
        "Slug hanya boleh huruf kecil, angka, dan tanda hubung (tanpa spasi, tanpa tanda hubung di awal/akhir).",
    };
  }
  if (RESERVED_INVITATION_SLUGS.includes(value)) {
    return {
      valid: false,
      message: "Slug ini dicadangkan oleh sistem. Pilih slug lain.",
    };
  }
  return { valid: true };
}
