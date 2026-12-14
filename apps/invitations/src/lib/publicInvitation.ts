export interface PublicCouple {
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

export interface PublicEvent {
  event_type: string;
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

import type {
  FamilyInfoContent,
  InvitationExtrasContent,
  InvitationFeatures,
} from "@temu-janji/shared";

export interface PublicGift {
  bank_name?: string;
  account_number?: string;
  account_holder?: string;
  gift_address?: string;
  gift_maps_url?: string;
}

export interface PublicStoryItem {
  year: string;
  label?: string;
  title: string;
  description: string;
}

export interface PublicContent {
  opening_text: string | null;
  quote_text: string | null;
  closing_text: string | null;
  music_track?: string | null;
  features?: InvitationFeatures;
  gift?: PublicGift | null;
  story_items?: PublicStoryItem[] | null;
  family_info?: FamilyInfoContent | null;
  extras?: InvitationExtrasContent | null;
}

export interface PublicGalleryPhoto {
  url: string;
  thumb_url?: string;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
  photo_role?: string;
}

export interface PublicWish {
  guest_name: string;
  message: string;
  created_at: string;
}

export interface PublicInvitationPayload {
  template_slug: string;
  invitation_slug: string;
  couple: PublicCouple;
  events: PublicEvent[];
  content: PublicContent;
  gallery: PublicGalleryPhoto[];
  wishes?: PublicWish[];
}

export type PublicInvitationResult =
  | { status: "ok"; data: PublicInvitationPayload }
  | { status: "not_found" }
  | { status: "error"; message: string };

interface EdgeResponseBody {
  ok?: boolean;
  code?: string;
  error?: string;
  invitation?: PublicInvitationPayload;
}

export async function fetchPublicInvitation(
  templateSlug: string | null,
  invitationSlug: string,
  signal?: AbortSignal,
): Promise<PublicInvitationResult> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !anonKey) {
    return {
      status: "error",
      message: "Konfigurasi Supabase untuk aplikasi undangan belum tersedia.",
    };
  }

  const query = new URLSearchParams({ slug: invitationSlug });
  if (templateSlug && templateSlug.trim()) {
    query.set("template", templateSlug.trim());
  }
  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/public-invitation?${query.toString()}`;

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      signal,
    });

    if (response.status === 404) {
      return { status: "not_found" };
    }

    const body = (await response.json().catch(() => null)) as EdgeResponseBody | null;
    if (!response.ok || !body?.ok || !body.invitation) {
      return {
        status: "error",
        message: body?.error ?? "Gagal memuat undangan. Silakan coba kembali.",
      };
    }

    return { status: "ok", data: body.invitation };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server undangan. Periksa koneksi Anda.",
    };
  }
}

async function postPublicRsvpOrWish(
  payload: Record<string, unknown>,
): Promise<{ message: string }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !anonKey) {
    throw new Error("Konfigurasi Supabase belum tersedia.");
  }

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/public-rsvp-wish`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json().catch(() => null)) as
    | { ok?: boolean; message?: string; error?: string }
    | null;

  if (!response.ok || !body?.ok) {
    throw new Error(body?.error ?? "Gagal mengirim data. Silakan coba kembali.");
  }

  return { message: body.message ?? "Berhasil dikirim." };
}

export async function submitPublicRsvp(params: {
  template: string;
  slug: string;
  guestName: string;
  attendance: "attending" | "not_attending" | "undecided";
  guestCount: number;
}): Promise<{ message: string }> {
  return postPublicRsvpOrWish({
    template: params.template,
    slug: params.slug,
    action: "rsvp",
    guest_name: params.guestName,
    attendance: params.attendance,
    guest_count: params.guestCount,
  });
}

export async function submitPublicWish(params: {
  template: string;
  slug: string;
  guestName: string;
  message: string;
}): Promise<{ message: string }> {
  return postPublicRsvpOrWish({
    template: params.template,
    slug: params.slug,
    action: "wish",
    guest_name: params.guestName,
    message: params.message,
  });
}
