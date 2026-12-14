export type CoupleGender = "female" | "male";

export type ChildOrderKey =
  | "first"
  | "second"
  | "third"
  | "fourth"
  | "fifth"
  | "youngest"
  | "only"
  | "hidden"
  | "custom";

export interface ChildOrderOption {
  value: ChildOrderKey;
  label: string;
  word: string;
}

export const CHILD_ORDER_OPTIONS: readonly ChildOrderOption[] = [
  { value: "first", label: "Anak pertama", word: "pertama" },
  { value: "second", label: "Anak kedua", word: "kedua" },
  { value: "third", label: "Anak ketiga", word: "ketiga" },
  { value: "fourth", label: "Anak keempat", word: "keempat" },
  { value: "fifth", label: "Anak kelima", word: "kelima" },
  { value: "youngest", label: "Anak bungsu", word: "bungsu" },
  { value: "only", label: "Anak tunggal", word: "tunggal" },
  { value: "hidden", label: "Tidak ingin ditampilkan", word: "" },
  { value: "custom", label: "Tulis sendiri", word: "" },
] as const;

export const GENDER_OPTIONS: readonly { value: CoupleGender; label: string }[] = [
  { value: "female", label: "Perempuan (Putri)" },
  { value: "male", label: "Laki-laki (Putra)" },
] as const;

export interface FamilyInfoContent {
  bride_gender?: CoupleGender;
  bride_child_order?: ChildOrderKey;
  bride_child_order_custom?: string;
  bride_child_order_text?: string;
  bride_instagram?: string;
  groom_gender?: CoupleGender;
  groom_child_order?: ChildOrderKey;
  groom_child_order_custom?: string;
  groom_child_order_text?: string;
  groom_instagram?: string;
}

export interface InvitationExtrasContent {
  rsvp_deadline?: string;
  hashtag?: string;
  intro_greeting?: string;
  intro_quote_translation?: string;
}

const WORD_BY_ORDER: Record<string, string> = {
  first: "pertama",
  second: "kedua",
  third: "ketiga",
  fourth: "keempat",
  fifth: "kelima",
  youngest: "bungsu",
  only: "tunggal",
};

/**
 * Menghasilkan teks urutan anak secara konsisten dari pilihan jenis kelamin dan urutan kelahiran.
 * Mengembalikan `null` jika belum diatur (agar adapter tetap memakai fallback data lama),
 * `""` jika memilih "hidden" (tidak ditampilkan), atau teks lengkap seperti "Putri kedua dari".
 */
export function buildChildOrderLabel(
  gender: CoupleGender,
  order: ChildOrderKey | null | undefined,
  customText?: string | null,
): string | null {
  if (!order) return null;
  if (order === "hidden") return "";
  if (order === "custom") {
    return (customText ?? "").trim();
  }
  const word = WORD_BY_ORDER[order];
  if (!word) return null;
  const prefix = gender === "male" ? "Putra" : "Putri";
  return `${prefix} ${word} dari`;
}

export function normalizeInstagramHandle(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  if (!cleaned) return undefined;
  cleaned = cleaned
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .split(/[?#]/)[0]
    .replace(/\/+$/, "")
    .trim();
  if (!cleaned) return undefined;
  return cleaned.startsWith("@") ? cleaned : `@${cleaned}`;
}

/**
 * Membangun URL profil Instagram yang valid (`https://instagram.com/username`)
 * dari handle dengan atau tanpa `@`. Mengembalikan `null` jika kosong atau tidak valid.
 */
export function buildInstagramProfileUrl(raw?: string | null): string | null {
  const normalized = normalizeInstagramHandle(raw);
  if (!normalized) return null;
  const username = normalized.replace(/^@+/, "").trim();
  if (!username || !/^[a-zA-Z0-9._]{1,30}$/.test(username)) return null;
  return `https://instagram.com/${username}`;
}

export function getThemeFieldSupport(templateSlug?: string | null) {
  const slug = (templateSlug ?? "").trim().toLowerCase();
  return {
    supportsInstagram:
      slug === "prestige" || slug === "monograph" || slug === "pusaka",
    supportsHashtag: slug === "classique" || slug === "pusaka",
    supportsPusakaIntro: slug === "pusaka",
  };
}
