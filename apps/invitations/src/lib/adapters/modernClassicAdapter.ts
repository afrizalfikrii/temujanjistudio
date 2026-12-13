import type { WeddingEvent } from "@temu-janji/shared";
import {
  modernClassicDemo,
  type ModernClassicDemoData,
} from "../../data/demos/modern-classic";
import type { PublicEvent, PublicInvitationPayload } from "../publicInvitation";

const TIMEZONE_OFFSET: Record<string, string> = {
  WIB: "+07:00",
  "Asia/Jakarta": "+07:00",
  WITA: "+08:00",
  "Asia/Makassar": "+08:00",
  WIT: "+09:00",
  "Asia/Jayapura": "+09:00",
};

const TIMEZONE_LABEL: Record<string, string> = {
  WIB: "WIB",
  "Asia/Jakarta": "WIB",
  WITA: "WITA",
  "Asia/Makassar": "WITA",
  WIT: "WIT",
  "Asia/Jayapura": "WIT",
};

const EVENT_TYPE_LABELS: Record<string, string> = {
  akad: "Akad Nikah",
  resepsi: "Resepsi Pernikahan",
  ngunduh_mantu: "Ngunduh Mantu",
  other: "Acara Spesial",
};

function firstWord(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || fullName.trim();
}

function formatParents(
  father: string | null,
  mother: string | null,
  fallback: string,
): string {
  const parts = [father?.trim(), mother?.trim()].filter(
    (part): part is string => Boolean(part),
  );
  return parts.length > 0 ? parts.join(" & ") : fallback;
}

function parseDateParts(dateStr: string): Date | null {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  const parsed = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatTimeShort(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.trim().split(":");
  if (parts.length < 2) return null;
  return `${parts[0].padStart(2, "0")}.${parts[1].padStart(2, "0")}`;
}

function formatEventTimeRange(ev: PublicEvent): string {
  const start = formatTimeShort(ev.start_time);
  const end = formatTimeShort(ev.end_time);
  const tz = TIMEZONE_LABEL[ev.timezone] ?? (ev.timezone || "WIB");

  if (start && end) return `${start} — ${end} ${tz}`;
  if (start) return `${start} ${tz} — Selesai`;
  return `Waktu menyusul (${tz})`;
}

function formatEventDateText(dateStr: string): string {
  const date = parseDateParts(dateStr);
  if (!date) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function buildIsoFromEvent(ev: PublicEvent): string {
  const offset = TIMEZONE_OFFSET[ev.timezone] ?? "+07:00";
  const rawTime = ev.start_time?.trim();
  const timePart = rawTime
    ? rawTime.length === 5
      ? `${rawTime}:00`
      : rawTime.slice(0, 8)
    : "08:00:00";
  return `${ev.event_date}T${timePart}${offset}`;
}

function mapEvent(ev: PublicEvent, index: number): WeddingEvent {
  const num = String(index + 1).padStart(2, "0");
  const typeLabel = EVENT_TYPE_LABELS[ev.event_type] ?? "Acara";
  const title = ev.event_name?.trim() || typeLabel;
  const addressParts = [ev.full_address?.trim(), ev.additional_info?.trim()].filter(
    (part): part is string => Boolean(part),
  );

  return {
    label: `${num} / ${typeLabel.split(" ")[0]}`,
    title,
    dateText: formatEventDateText(ev.event_date),
    timeText: formatEventTimeRange(ev),
    venueName: ev.venue_name?.trim() || "Lokasi menyusul",
    address: addressParts.join(" · ") || "Alamat menyusul",
    mapsUrl: ev.maps_url?.trim() || "https://maps.google.com",
  };
}

function toHashtagToken(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
}

function extractCity(address: string | null): string {
  if (!address) return "";
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : "";
}

/**
 * Memetakan payload dari Edge Function `public-invitation` menjadi struktur
 * `ModernClassicDemoData` tanpa mengubah desain visual tema CLASSIQUE.
 */
export function adaptModernClassicInvitation(
  payload: PublicInvitationPayload,
): ModernClassicDemoData {
  const { couple, events, content, gallery } = payload;

  const brideFull = couple.bride_full_name.trim();
  const brideShort = couple.bride_nickname?.trim() || firstWord(brideFull);
  const groomFull = couple.groom_full_name.trim();
  const groomShort = couple.groom_nickname?.trim() || firstWord(groomFull);

  const primaryEvent = events[0];
  const primaryDate = primaryEvent ? parseDateParts(primaryEvent.event_date) : null;

  const pad2 = (n: number) => String(n).padStart(2, "0");
  const dayNum = primaryDate ? pad2(primaryDate.getUTCDate()) : "";
  const monthNum = primaryDate ? pad2(primaryDate.getUTCMonth() + 1) : "";
  const yearFull = primaryDate ? String(primaryDate.getUTCFullYear()) : "";
  const yearShort = yearFull ? yearFull.slice(-2) : "";

  const heroDayName = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        timeZone: "UTC",
      }).format(primaryDate)
    : modernClassicDemo.heroDayName;

  const dayMonthLabel = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(primaryDate)
    : modernClassicDemo.eventDayTitle;

  const fullMonthDateLabel = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(primaryDate)
    : modernClassicDemo.openingDateLabel;

  const openingDateNumeric =
    dayNum && monthNum && yearFull
      ? `${dayNum} · ${monthNum} · ${yearFull}`
      : modernClassicDemo.openingDateNumeric;

  const heroShortDate =
    dayNum && monthNum && yearShort
      ? `${dayNum} · ${monthNum} · ${yearShort}`
      : modernClassicDemo.heroShortDate;

  const coverPhoto = gallery.find((item) => item.is_cover) ?? gallery[0];
  const secondaryPhoto = gallery[1] ?? coverPhoto;
  const thirdPhoto = gallery[2] ?? secondaryPhoto;

  const mappedGallery = gallery.map((item, idx) => ({
    src: item.url,
    alt:
      item.alt_text?.trim() ||
      item.caption?.trim() ||
      `Potret ${brideShort} dan ${groomShort} (${idx + 1})`,
    caption: item.caption?.trim() || undefined,
  }));

  const storyText = couple.story?.trim();
  const mappedStory = storyText
    ? [
        {
          year: "Kisah Kami",
          title: "Perjalanan Cinta",
          description: storyText,
        },
      ]
    : [];

  const quoteText = content.quote_text?.trim();
  const hashtag = `#${toHashtagToken(brideShort)}${toHashtagToken(groomShort)}`;

  return {
    ...modernClassicDemo,
    slug: payload.invitation_slug,
    templateId: "modern-classic",
    eventDateIso: primaryEvent
      ? buildIsoFromEvent(primaryEvent)
      : modernClassicDemo.eventDateIso,
    city:
      (primaryEvent ? extractCity(primaryEvent.full_address) : "") ||
      "Indonesia",

    openingDateLabel: fullMonthDateLabel,
    openingDateNumeric,
    heroDayName: heroDayName.charAt(0).toUpperCase() + heroDayName.slice(1),
    heroShortDate,
    heroPhotoUrl: coverPhoto?.url ?? modernClassicDemo.heroPhotoUrl,
    heroPhotoAlt:
      coverPhoto?.alt_text?.trim() ||
      `Potret ${brideShort} dan ${groomShort}`,

    quote: quoteText || modernClassicDemo.quote,
    introMessage:
      content.opening_text?.trim() || modernClassicDemo.introMessage,

    bride: {
      shortName: brideShort,
      fullName:
        brideFull.toLowerCase() === brideShort.toLowerCase() ? "" : brideFull,
      childOrder: "Putri dari",
      parents: formatParents(
        couple.bride_father_name,
        couple.bride_mother_name,
        "Keluarga Mempelai Wanita",
      ),
      photoUrl: coverPhoto?.url ?? modernClassicDemo.bride.photoUrl,
    },
    groom: {
      shortName: groomShort,
      fullName:
        groomFull.toLowerCase() === groomShort.toLowerCase() ? "" : groomFull,
      childOrder: "Putra dari",
      parents: formatParents(
        couple.groom_father_name,
        couple.groom_mother_name,
        "Keluarga Mempelai Pria",
      ),
      photoUrl: secondaryPhoto?.url ?? modernClassicDemo.groom.photoUrl,
    },

    storyImageUrl: secondaryPhoto?.url ?? modernClassicDemo.storyImageUrl,
    storyImageAlt: `Kisah ${brideShort} dan ${groomShort}`,
    story: mappedStory,

    eventDayTitle: dayMonthLabel,
    eventYearWords: yearFull || modernClassicDemo.eventYearWords,
    events: events.map(mapEvent),

    gallery: mappedGallery,
    galleryQuote: quoteText
      ? `“${quoteText}”`
      : modernClassicDemo.galleryQuote,

    // Rekening hadiah dan musik tetap memakai bawaan tema untuk tahap ini.
    initialWishes: (payload.wishes ?? []).map((item) => ({
      name: item.guest_name,
      message: item.message,
    })),

    closingMessage:
      content.closing_text?.trim() || modernClassicDemo.closingMessage,
    closingPhotoUrl: thirdPhoto?.url ?? modernClassicDemo.closingPhotoUrl,
    closingPhotoAlt: `${brideShort} dan ${groomShort}`,
    footerText: "Temu Janji Studio",
    hashtag: hashtag.length > 1 ? hashtag : modernClassicDemo.hashtag,
  };
}
