import type {
  FamilyInfoContent,
  InvitationExtrasContent,
  LoveStoryItem,
} from "@temu-janji/shared";
import type {
  CoupleRecord,
  EventRecord,
  EventType,
  GalleryItemWithUrl,
  GiftContentInput,
  InvitationContentRecord,
} from "./customer";
import type { OrderRecord, TemplateSlug } from "./order";

export type FormTokenStatus = "active" | "used" | "revoked" | "expired";

export interface FormTokenSummary {
  id: string;
  order_id: string;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface GeneratedFormLinkResult {
  token: string;
  expiresAt: string;
  url: string;
  orderUpdated: boolean;
}

export type CustomerTokenErrorCode =
  | "invalid"
  | "expired"
  | "used"
  | "revoked"
  | "unavailable"
  | "gallery_limit"
  | "payload_too_large"
  | "validation_error"
  | "internal_error";

export interface CustomerFormOrderSummary {
  order_code: string | null;
  customer_name: string;
  template_slug: TemplateSlug;
}

export interface CustomerFormSessionResponse {
  ok: true;
  expires_at: string;
  max_gallery_photos?: number;
  order: CustomerFormOrderSummary;
  couple: CoupleRecord | null;
  events: EventRecord[];
  invitation_content: InvitationContentRecord | null;
  galleries: GalleryItemWithUrl[];
}

export interface CustomerFormEventPayload {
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

export interface CustomerFormSubmitPayload {
  couple: {
    bride_full_name: string;
    bride_nickname: string | null;
    bride_father_name: string | null;
    bride_mother_name: string | null;
    groom_full_name: string;
    groom_nickname: string | null;
    groom_father_name: string | null;
    groom_mother_name: string | null;
    story: string | null;
  };
  events: CustomerFormEventPayload[];
  invitation_content: {
    opening_text: string | null;
    quote_text: string | null;
    closing_text: string | null;
    gift?: GiftContentInput | null;
    story_items?: LoveStoryItem[] | null;
    family_info?: FamilyInfoContent | null;
    extras?: InvitationExtrasContent | null;
  };
}

export function deriveFormTokenStatus(
  token: Pick<FormTokenSummary, "expires_at" | "used_at" | "revoked_at">,
  nowMs: number = Date.now(),
): FormTokenStatus {
  if (token.revoked_at) {
    return "revoked";
  }
  if (token.used_at) {
    return "used";
  }
  const expiresMs = new Date(token.expires_at).getTime();
  if (Number.isNaN(expiresMs) || expiresMs <= nowMs) {
    return "expired";
  }
  return "active";
}

/**
 * Memeriksa apakah pesanan memenuhi alur bisnis untuk dibuatkan tautan formulir pelanggan.
 * Sesuai AGENTS.md Bagian 8: pembayaran harus sudah dikonfirmasi (pending DP / paid),
 * dan pesanan belum dibatalkan maupun sudah terbit.
 */
export function canOrderCreateFormLink(
  order: Pick<OrderRecord, "order_status" | "payment_status">,
): { allowed: boolean; reason?: string } {
  if (order.order_status === "cancelled") {
    return {
      allowed: false,
      reason: "Pesanan berstatus Dibatalkan tidak dapat dibuatkan tautan formulir.",
    };
  }

  if (order.order_status === "published") {
    return {
      allowed: false,
      reason:
        "Undangan sudah berstatus Terbit. Pengubahan data selanjutnya dilakukan melalui modul Customers.",
    };
  }

  if (order.payment_status === "unpaid" || order.payment_status === "refunded") {
    return {
      allowed: false,
      reason:
        "Konfirmasi pembayaran terlebih dahulu (ubah status pembayaran ke Menunggu Konfirmasi atau Lunas) sebelum membuat tautan formulir.",
    };
  }

  return { allowed: true };
}

export function isValidRawFormToken(token: string): boolean {
  return /^[0-9a-f]{64}$/i.test(token.trim());
}
