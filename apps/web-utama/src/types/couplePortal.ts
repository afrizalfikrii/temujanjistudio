import type { RsvpAttendance } from "./customer";
import type { OrderStatus, TemplateSlug } from "./order";

export type CouplePortalTokenStatus = "active" | "revoked" | "expired";

export interface CouplePortalTokenSummary {
  id: string;
  order_id: string;
  expires_at: string;
  revoked_at: string | null;
  last_accessed_at: string | null;
  created_at: string;
}

export interface GeneratedCouplePortalLink {
  token: string;
  url: string;
  expiresAt: string;
}

export interface CouplePortalOrderSummary {
  order_code: string | null;
  template_slug: TemplateSlug;
  invitation_slug: string | null;
  order_status: OrderStatus;
}

export interface CouplePortalCoupleNames {
  bride_full_name: string;
  bride_nickname: string | null;
  groom_full_name: string;
  groom_nickname: string | null;
}

export interface CouplePortalRsvpItem {
  id: string;
  guest_name: string;
  attendance: RsvpAttendance;
  guest_count: number;
  created_at: string;
}

export interface CouplePortalWishItem {
  id: string;
  guest_name: string;
  message: string;
  is_approved: boolean;
  created_at: string;
}

export interface CouplePortalSessionData {
  order: CouplePortalOrderSummary;
  couple: CouplePortalCoupleNames | null;
  rsvps: CouplePortalRsvpItem[];
  wishes: CouplePortalWishItem[];
  expires_at: string;
}

export function deriveCouplePortalTokenStatus(
  token: Pick<CouplePortalTokenSummary, "revoked_at" | "expires_at">,
): CouplePortalTokenStatus {
  if (token.revoked_at) return "revoked";
  if (new Date(token.expires_at).getTime() <= Date.now()) return "expired";
  return "active";
}

export function isValidRawCouplePortalToken(token: string): boolean {
  return /^[0-9a-f]{64}$/i.test(token.trim());
}
