import {
  buildChildOrderLabel,
  normalizeInstagramHandle,
  resolveMusicUrl,
  type InvitationData,
  type WeddingEvent,
} from "@temu-janji/shared";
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

export interface AdaptedBaseResult {
  baseData: InvitationData;
  formatted: {
    brideShort: string;
    groomShort: string;
    brideInitial: string;
    groomInitial: string;
    heroDayName: string;
    dayNum: string;
    monthNum: string;
    yearFull: string;
    yearShort: string;
    dayMonthLabel: string;
    monthYearLabel: string;
    fullMonthDateLabel: string;
    openingDateNumeric: string;
    heroShortDate: string;
    coverPhotoUrl: string | null;
    secondaryPhotoUrl: string | null;
    thirdPhotoUrl: string | null;
    quoteText: string;
    closingText: string;
    hashtag: string;
    city: string;
    introGreeting?: string;
    introQuoteTranslation?: string;
  };
}

export function buildBaseInvitationData(
  payload: PublicInvitationPayload,
  demoBase: InvitationData,
  fallbackClosingText: string,
): AdaptedBaseResult {
  const { couple, events, content, gallery } = payload;

  const brideFull = couple.bride_full_name.trim();
  const brideShort = couple.bride_nickname?.trim() || firstWord(brideFull);
  const groomFull = couple.groom_full_name.trim();
  const groomShort = couple.groom_nickname?.trim() || firstWord(groomFull);

  const primaryEvent = events[0];
  const nowMs = Date.now();
  const countdownEvent =
    events.find((ev) => {
      const parsedMs = Date.parse(buildIsoFromEvent(ev));
      return Number.isFinite(parsedMs) && parsedMs > nowMs;
    }) ?? primaryEvent;
  const primaryDate = primaryEvent ? parseDateParts(primaryEvent.event_date) : null;

  const pad2 = (n: number) => String(n).padStart(2, "0");
  const dayNum = primaryDate ? pad2(primaryDate.getUTCDate()) : "01";
  const monthNum = primaryDate ? pad2(primaryDate.getUTCMonth() + 1) : "01";
  const yearFull = primaryDate ? String(primaryDate.getUTCFullYear()) : "2027";
  const yearShort = yearFull.slice(-2);

  const rawDayName = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        timeZone: "UTC",
      }).format(primaryDate)
    : "Sabtu";
  const heroDayName = rawDayName.charAt(0).toUpperCase() + rawDayName.slice(1);

  const dayMonthLabel = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(primaryDate)
    : "";

  const monthYearLabel = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(primaryDate)
    : "";

  const fullMonthDateLabel = primaryDate
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(primaryDate)
    : "";

  const galleryOnlyRows = gallery.filter(
    (item) => !item.photo_role || item.photo_role === "gallery",
  );

  const coverPhoto =
    gallery.find((item) => item.is_cover) ??
    galleryOnlyRows[0] ??
    gallery[0] ??
    null;

  const byRole = (role: string) =>
    gallery.find((item) => item.photo_role === role) ?? null;

  const heroPhoto = byRole("hero") ?? coverPhoto;
  const bridePhoto = byRole("bride") ?? heroPhoto;
  const groomPhoto = byRole("groom") ?? heroPhoto;
  const storyPhoto = byRole("story") ?? galleryOnlyRows[0] ?? heroPhoto;
  const closingPhoto =
    byRole("closing") ?? galleryOnlyRows[1] ?? galleryOnlyRows[0] ?? heroPhoto;

  const mappedGallery = galleryOnlyRows.map((item, idx) => ({
    src: item.thumb_url ?? item.url,
    alt:
      item.alt_text?.trim() ||
      item.caption?.trim() ||
      `Potret ${brideShort} dan ${groomShort} (${idx + 1})`,
    caption: item.caption?.trim() || undefined,
  }));

  const storyItemsFromContent = Array.isArray(content.story_items)
    ? content.story_items.filter(
        (item) => item && (item.title?.trim() || item.description?.trim()),
      )
    : [];
  const storyText = couple.story?.trim();
  const mappedStory =
    storyItemsFromContent.length > 0
      ? storyItemsFromContent.map((item) => ({
          year: item.year?.trim() || "Kisah Kami",
          ...(item.label?.trim() ? { label: item.label.trim() } : {}),
          title: item.title?.trim() || "Momen Spesial",
          description: item.description?.trim() || "",
        }))
      : storyText
        ? [
            {
              year: "Kisah Kami",
              title: "Perjalanan Cinta",
              description: storyText,
            },
          ]
        : [];

  const quoteText = content.quote_text?.trim() || demoBase.quote;
  const closingText = content.closing_text?.trim() || fallbackClosingText;
  const city =
    (primaryEvent ? extractCity(primaryEvent.full_address) : "") || "Indonesia";
  const familyInfo = content.family_info;
  const extras = content.extras;

  const computedBrideOrder =
    familyInfo?.bride_child_order !== undefined
      ? buildChildOrderLabel(
          familyInfo.bride_gender ?? "female",
          familyInfo.bride_child_order,
          familyInfo.bride_child_order_custom,
        )
      : familyInfo?.bride_child_order_text !== undefined
        ? familyInfo.bride_child_order_text
        : null;
  const brideChildOrder =
    computedBrideOrder !== null ? computedBrideOrder : "Putri dari";

  const computedGroomOrder =
    familyInfo?.groom_child_order !== undefined
      ? buildChildOrderLabel(
          familyInfo.groom_gender ?? "male",
          familyInfo.groom_child_order,
          familyInfo.groom_child_order_custom,
        )
      : familyInfo?.groom_child_order_text !== undefined
        ? familyInfo.groom_child_order_text
        : null;
  const groomChildOrder =
    computedGroomOrder !== null ? computedGroomOrder : "Putra dari";

  const brideInstagram = normalizeInstagramHandle(familyInfo?.bride_instagram);
  const groomInstagram = normalizeInstagramHandle(familyInfo?.groom_instagram);

  const customHashtag = extras?.hashtag?.trim();
  const autoHashtagToken = `#${toHashtagToken(brideShort)}${toHashtagToken(groomShort)}`;
  const hashtag = customHashtag
    ? customHashtag.startsWith("#")
      ? customHashtag
      : `#${customHashtag}`
    : autoHashtagToken.length > 1
      ? autoHashtagToken
      : "#TEMUJANJI";

  const rawGift = content.gift;
  const hasCustomBank = Boolean(
    rawGift?.bank_name?.trim() ||
      rawGift?.account_number?.trim() ||
      rawGift?.account_holder?.trim(),
  );
  const mappedGift = {
    bankName: hasCustomBank
      ? rawGift?.bank_name?.trim() || "-"
      : demoBase.gift.bankName,
    accountNumber: hasCustomBank
      ? rawGift?.account_number?.trim() || "-"
      : demoBase.gift.accountNumber,
    accountHolder: hasCustomBank
      ? rawGift?.account_holder?.trim() || "-"
      : demoBase.gift.accountHolder,
    giftAddress: rawGift?.gift_address?.trim() || undefined,
    giftMapsUrl: rawGift?.gift_maps_url?.trim() || undefined,
  };

  const baseData: InvitationData = {
    ...demoBase,
    slug: payload.invitation_slug,
    eventDateIso: countdownEvent
      ? buildIsoFromEvent(countdownEvent)
      : demoBase.eventDateIso,
    city,
    quote: quoteText,
    introMessage: content.opening_text?.trim() || demoBase.introMessage,
    bride: {
      shortName: brideShort,
      fullName:
        brideFull.toLowerCase() === brideShort.toLowerCase() ? "" : brideFull,
      childOrder: brideChildOrder,
      parents: formatParents(
        couple.bride_father_name,
        couple.bride_mother_name,
        "Keluarga Mempelai Wanita",
      ),
      ...(brideInstagram ? { instagram: brideInstagram } : {}),
      photoUrl: bridePhoto?.url ?? demoBase.bride.photoUrl,
    },
    groom: {
      shortName: groomShort,
      fullName:
        groomFull.toLowerCase() === groomShort.toLowerCase() ? "" : groomFull,
      childOrder: groomChildOrder,
      parents: formatParents(
        couple.groom_father_name,
        couple.groom_mother_name,
        "Keluarga Mempelai Pria",
      ),
      ...(groomInstagram ? { instagram: groomInstagram } : {}),
      photoUrl: groomPhoto?.url ?? demoBase.groom.photoUrl,
    },
    story: mappedStory,
    events: events.map(mapEvent),
    gallery: mappedGallery,
    gift: mappedGift,
    ...(extras?.rsvp_deadline?.trim()
      ? { rsvpDeadline: extras.rsvp_deadline.trim() }
      : {}),
    musicUrl: resolveMusicUrl(content.music_track),
    features: content.features,
    initialWishes: (payload.wishes ?? []).map((item) => ({
      name: item.guest_name,
      message: item.message,
    })),
  };

  return {
    baseData,
    formatted: {
      brideShort,
      groomShort,
      brideInitial: brideShort.charAt(0).toUpperCase() || "A",
      groomInitial: groomShort.charAt(0).toUpperCase() || "B",
      heroDayName,
      dayNum,
      monthNum,
      yearFull,
      yearShort,
      dayMonthLabel,
      monthYearLabel,
      fullMonthDateLabel,
      openingDateNumeric: `${dayNum} · ${monthNum} · ${yearFull}`,
      heroShortDate: `${dayNum} · ${monthNum} · ${yearShort}`,
      coverPhotoUrl: heroPhoto?.url ?? null,
      secondaryPhotoUrl: storyPhoto?.url ?? null,
      thirdPhotoUrl: closingPhoto?.url ?? null,
      quoteText,
      closingText,
      hashtag,
      city,
      ...(extras?.intro_greeting?.trim()
        ? { introGreeting: extras.intro_greeting.trim() }
        : {}),
      ...(extras?.intro_quote_translation?.trim()
        ? { introQuoteTranslation: extras.intro_quote_translation.trim() }
        : {}),
    },
  };
}
