export const EVENT_TYPES = [
  "akad",
  "resepsi",
  "ngunduh_mantu",
  "other",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface EventTypeOption {
  value: EventType;
  label: string;
}

export const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  { value: "akad", label: "Akad Nikah" },
  { value: "resepsi", label: "Resepsi" },
  { value: "ngunduh_mantu", label: "Ngunduh Mantu" },
  { value: "other", label: "Acara Lainnya" },
];

export const EVENT_TYPE_LABEL_MAP: Record<EventType, string> = {
  akad: "Akad Nikah",
  resepsi: "Resepsi",
  ngunduh_mantu: "Ngunduh Mantu",
  other: "Acara Lainnya",
};

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB (Asia/Jakarta)" },
  { value: "Asia/Makassar", label: "WITA (Asia/Makassar)" },
  { value: "Asia/Jayapura", label: "WIT (Asia/Jayapura)" },
] as const;

export const ALLOWED_GALLERY_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_GALLERY_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (sesuai limit bucket 5242880 bytes)

export interface CoupleRecord {
  id: string;
  order_id: string;
  bride_full_name: string;
  bride_nickname: string | null;
  bride_father_name: string | null;
  bride_mother_name: string | null;
  groom_full_name: string;
  groom_nickname: string | null;
  groom_father_name: string | null;
  groom_mother_name: string | null;
  story: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpsertCoupleInput {
  bride_full_name: string;
  bride_nickname: string | null;
  bride_father_name: string | null;
  bride_mother_name: string | null;
  groom_full_name: string;
  groom_nickname: string | null;
  groom_father_name: string | null;
  groom_mother_name: string | null;
  story: string | null;
}

export interface EventRecord {
  id: string;
  order_id: string;
  event_type: EventType;
  event_name: string | null;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  timezone: string;
  venue_name: string | null;
  full_address: string | null;
  maps_url: string | null;
  additional_info: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaveEventInput {
  event_type: EventType;
  event_name: string | null;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  timezone: string;
  venue_name: string | null;
  full_address: string | null;
  maps_url: string | null;
  additional_info: string | null;
}

export type JsonObject = Record<string, unknown>;

export interface GiftContentInput {
  bank_name?: string;
  account_number?: string;
  account_holder?: string;
  gift_address?: string;
  gift_maps_url?: string;
}

export interface InvitationContentRecord {
  id: string;
  order_id: string;
  opening_text: string | null;
  quote_text: string | null;
  closing_text: string | null;
  content: JsonObject;
  theme_settings: JsonObject;
  created_at: string;
  updated_at: string;
}

export interface UpsertInvitationContentInput {
  opening_text: string | null;
  quote_text: string | null;
  closing_text: string | null;
  content: JsonObject;
  theme_settings: JsonObject;
}

export type PhotoRole =
  | "hero"
  | "bride"
  | "groom"
  | "story"
  | "closing"
  | "gallery";

export const PHOTO_ROLE_OPTIONS: readonly { value: PhotoRole; label: string }[] = [
  { value: "gallery", label: "Galeri Undangan" },
  { value: "hero", label: "Sampul Utama (Hero)" },
  { value: "bride", label: "Foto Mempelai Wanita" },
  { value: "groom", label: "Foto Mempelai Pria" },
  { value: "story", label: "Foto Kisah Cinta" },
  { value: "closing", label: "Foto Penutup" },
];

export const PHOTO_ROLE_LABEL_MAP: Record<PhotoRole, string> = {
  hero: "Sampul Utama (Hero)",
  bride: "Foto Mempelai Wanita",
  groom: "Foto Mempelai Pria",
  story: "Foto Kisah Cinta",
  closing: "Foto Penutup",
  gallery: "Galeri Undangan",
};

export interface GalleryRecord {
  id: string;
  order_id: string;
  storage_path: string;
  display_path?: string | null;
  thumb_path?: string | null;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
  photo_role?: PhotoRole;
  created_at: string;
}

export interface GalleryItemWithUrl extends GalleryRecord {
  signedUrl: string | null;
  thumbUrl?: string | null;
  originalUrl?: string | null;
}

export interface UpdateGalleryMetaInput {
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  photo_role?: PhotoRole;
}

export type RsvpAttendance = "attending" | "not_attending" | "undecided";

export interface RsvpRecord {
  id: string;
  order_id: string;
  guest_name: string;
  attendance: RsvpAttendance;
  guest_count: number;
  guest_phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface WishRecord {
  id: string;
  order_id: string;
  guest_name: string;
  message: string;
  is_approved: boolean;
  created_at: string;
}

export type PackageTier = "basic" | "premium" | "exclusive";

export interface PackageFeatureFlags {
  showCountdown: boolean;
  showGift: boolean;
  showRsvp: boolean;
  showWishes: boolean;
}

export const PACKAGE_TIER_PRESETS: Record<
  PackageTier,
  { label: string; features: PackageFeatureFlags }
> = {
  basic: {
    label: "Basic (The Essential)",
    features: {
      showCountdown: false,
      showGift: false,
      showRsvp: false,
      showWishes: false,
    },
  },
  premium: {
    label: "Premium (The Signature)",
    features: {
      showCountdown: true,
      showGift: true,
      showRsvp: true,
      showWishes: true,
    },
  },
  exclusive: {
    label: "Exclusive (The Bespoke)",
    features: {
      showCountdown: true,
      showGift: true,
      showRsvp: true,
      showWishes: true,
    },
  },
};

export interface StudioMusicOption {
  id: string;
  label: string;
  suggestedFor: string;
}

export const STUDIO_MUSIC_OPTIONS: readonly StudioMusicOption[] = [
  {
    id: "romantic-piano",
    label: "Romantic Piano — Instrumental",
    suggestedFor: "CLASSIQUE, TENDRE, MONOGRAPH",
  },
  {
    id: "acoustic-warmth",
    label: "Acoustic Warmth — Gitar & Strings",
    suggestedFor: "VERDANT, TENDRE",
  },
  {
    id: "classic-strings",
    label: "Classic Strings — Orkestra Lembut",
    suggestedFor: "PRESTIGE, CLASSIQUE",
  },
  {
    id: "javanese-gamelan",
    label: "Gamelan Jawa — Instrumental Lembut",
    suggestedFor: "PUSAKA",
  },
];

export function isValidEventType(value: string): value is EventType {
  return (EVENT_TYPES as readonly string[]).includes(value);
}

export function normalizeOptionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Mengubah format waktu PostgreSQL ("HH:MM:SS") menjadi "HH:MM" untuk input HTML time.
 */
export function formatTimeForInput(value: string | null): string {
  if (!value) return "";
  return value.slice(0, 5);
}

export function formatTimeDisplay(value: string | null): string {
  if (!value) return "—";
  return value.slice(0, 5);
}

export function validateEventInput(input: SaveEventInput): string | null {
  if (!isValidEventType(input.event_type)) {
    return "Jenis acara tidak valid.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.event_date)) {
    return "Tanggal acara wajib diisi dengan format yang valid.";
  }

  if (!input.timezone.trim()) {
    return "Zona waktu wajib diisi.";
  }

  if (input.start_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(input.start_time)) {
    return "Format jam mulai tidak valid.";
  }

  if (input.end_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(input.end_time)) {
    return "Format jam selesai tidak valid.";
  }

  if (input.start_time && input.end_time) {
    const startNorm = input.start_time.slice(0, 5);
    const endNorm = input.end_time.slice(0, 5);
    if (endNorm <= startNorm) {
      return "Jam selesai harus lebih akhir daripada jam mulai.";
    }
  }

  if (input.maps_url) {
    try {
      const parsed = new URL(input.maps_url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return "Tautan Google Maps harus diawali http:// atau https://.";
      }
    } catch {
      return "Format tautan Google Maps tidak valid.";
    }
  }

  return null;
}

export function parseJsonObjectText(
  raw: string,
  fieldLabel: string,
): { ok: true; value: JsonObject } | { ok: false; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: {} };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      message: `${fieldLabel} bukan format JSON yang valid.`,
    };
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed) ||
    Object.getPrototypeOf(parsed) !== Object.prototype
  ) {
    return {
      ok: false,
      message: `${fieldLabel} harus berupa JSON object (contoh: {"key": "value"}).`,
    };
  }

  return { ok: true, value: parsed as JsonObject };
}

export function validateGalleryFile(file: File): string | null {
  if (
    !(ALLOWED_GALLERY_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return "Format file harus JPEG, PNG, atau WebP.";
  }

  if (file.size <= 0) {
    return "File gambar kosong atau tidak valid.";
  }

  if (file.size > MAX_GALLERY_FILE_BYTES) {
    return "Ukuran file maksimal adalah 5 MB.";
  }

  return null;
}

export function formatEventDateLabel(dateStr: string): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}
