import type {
  FamilyInfoContent,
  InvitationExtrasContent,
  LoveStoryItem,
} from "@temu-janji/shared";
import type { EventType } from "../../types/customer";
import type { StoryDraftItem } from "../admin/customers/StoryTimelineEditor";

export const CUSTOMER_FORM_STEPS = [
  { id: 1, title: "Data Mempelai", shortTitle: "Mempelai" },
  { id: 2, title: "Informasi Keluarga", shortTitle: "Keluarga" },
  { id: 3, title: "Jadwal & Lokasi", shortTitle: "Acara" },
  { id: 4, title: "Kisah & Konten", shortTitle: "Konten" },
  { id: 5, title: "Galeri Foto", shortTitle: "Galeri" },
  { id: 6, title: "Tambahan Tema", shortTitle: "Tambahan" },
  { id: 7, title: "Konfirmasi", shortTitle: "Kirim" },
] as const;

export interface EventDraft {
  enabled: boolean;
  event_type: EventType;
  event_name: string;
  event_date: string;
  start_time: string;
  end_time: string;
  timezone: string;
  venue_name: string;
  full_address: string;
  maps_url: string;
  additional_info: string;
}

export interface FormDraftState {
  brideFullName: string;
  brideNickname: string;
  brideFatherName: string;
  brideMotherName: string;
  groomFullName: string;
  groomNickname: string;
  groomFatherName: string;
  groomMotherName: string;
  familyInfo: FamilyInfoContent;
  story: string;
  storyItems: StoryDraftItem[];
  openingText: string;
  quoteText: string;
  closingText: string;
  giftBankName: string;
  giftAccountNumber: string;
  giftAccountHolder: string;
  giftAddress: string;
  giftMapsUrl: string;
  extras: InvitationExtrasContent;
  events: Record<EventType, EventDraft>;
}

export function createDefaultEvents(): Record<EventType, EventDraft> {
  return {
    akad: {
      enabled: true,
      event_type: "akad",
      event_name: "Akad Nikah",
      event_date: "",
      start_time: "08:00",
      end_time: "10:00",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    resepsi: {
      enabled: true,
      event_type: "resepsi",
      event_name: "Resepsi Pernikahan",
      event_date: "",
      start_time: "11:00",
      end_time: "14:00",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    ngunduh_mantu: {
      enabled: false,
      event_type: "ngunduh_mantu",
      event_name: "Ngunduh Mantu",
      event_date: "",
      start_time: "",
      end_time: "",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    other: {
      enabled: false,
      event_type: "other",
      event_name: "",
      event_date: "",
      start_time: "",
      end_time: "",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
  };
}

export function createEmptyDraft(): FormDraftState {
  return {
    brideFullName: "",
    brideNickname: "",
    brideFatherName: "",
    brideMotherName: "",
    groomFullName: "",
    groomNickname: "",
    groomFatherName: "",
    groomMotherName: "",
    familyInfo: {},
    story: "",
    storyItems: [],
    openingText: "",
    quoteText: "",
    closingText: "",
    giftBankName: "",
    giftAccountNumber: "",
    giftAccountHolder: "",
    giftAddress: "",
    giftMapsUrl: "",
    extras: {},
    events: createDefaultEvents(),
  };
}

export function toStoryPayload(items: StoryDraftItem[]): LoveStoryItem[] | null {
  const cleaned = items
    .filter((item) => item.title.trim() || item.description.trim())
    .map((item) => ({
      year: item.year.trim() || "Kisah Kami",
      title: item.title.trim() || "Momen Spesial",
      description: item.description.trim(),
    }));
  return cleaned.length > 0 ? cleaned : null;
}
