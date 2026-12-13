/**
 * Tipe data dasar untuk undangan digital Temu Janji Studio.
 * Disusun berdasarkan hasil audit keenam template undangan.
 */

export type TemplateId =
  | "aurelia"
  | "elora"
  | "modern-classic"
  | "roselle"
  | "sekar"
  | "veloura";

export interface CouplePerson {
  /** Nama panggilan atau nama depan yang sering tampil di judul. */
  shortName: string;
  /** Nama lengkap mempelai. */
  fullName: string;
  /** Keterangan urutan anak, misalnya "Putri pertama dari". */
  childOrder: string;
  /** Nama kedua orang tua. */
  parents: string;
  /** Username Instagram (opsional), misalnya "@aureliaisabella". */
  instagram?: string;
  /** URL foto profil mempelai. */
  photoUrl: string;
}

export interface LoveStoryItem {
  year: string;
  label?: string;
  title: string;
  description: string;
  photoUrl?: string;
}

export interface WeddingEvent {
  label: string;
  title: string;
  dateText: string;
  timeText: string;
  venueName: string;
  address: string;
  mapsUrl: string;
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface GiftAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  giftAddress?: string;
  giftMapsUrl?: string;
}

export interface WishItem {
  name: string;
  message: string;
  time?: string;
}

export type PackageTier = "basic" | "premium" | "exclusive";

export interface InvitationFeatures {
  showCountdown: boolean;
  showGift: boolean;
  showRsvp: boolean;
  showWishes: boolean;
}

export interface InvitationData {
  slug: string;
  templateId: TemplateId;
  /** Tanggal dan jam acara dalam format ISO-8601, contoh: "2026-11-21T09:00:00+07:00". */
  eventDateIso: string;
  city: string;
  quote: string;
  introMessage: string;
  bride: CouplePerson;
  groom: CouplePerson;
  story: LoveStoryItem[];
  events: WeddingEvent[];
  gallery: GalleryPhoto[];
  gift: GiftAccount;
  rsvpDeadline?: string;
  initialWishes: WishItem[];
  musicUrl?: string;
  features?: InvitationFeatures;
}
