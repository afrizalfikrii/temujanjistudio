/**
 * Data informasi utama studio Temu Janji Studio.
 * Ubah file ini untuk memperbarui nama brand, nomor WhatsApp, menu navigasi, dan teks kontak.
 */

export const STUDIO_INFO = {
  name: "TEMU JANJI STUDIO",
  displayName: "Temu Janji Studio",
  initials: "TJ",
  tagline: "Digital Wedding Invitation Studio",
  instagramHandle: "@temujanjistudio",
  instagramUrl: "https://instagram.com",
  whatsappNumber: "6281328922214",
  whatsappDisplay: "+62 813-2892-2214",
  operationalHours: "Available for consultation\nMonday — Saturday",
  copyrightYear: "2026",
} as const;

/**
 * Membuat tautan WhatsApp dengan pesan awal yang rapi dan otomatis ter-encode.
 */
export function createWhatsAppLink(customMessage?: string): string {
  const defaultMessage = `Halo ${STUDIO_INFO.displayName}, saya ingin konsultasi undangan digital.`;
  const text = encodeURIComponent(customMessage ?? defaultMessage);
  return `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${text}`;
}

export const NAV_ITEMS: ReadonlyArray<readonly [label: string, href: string]> = [
  ["Home", "#home"],
  ["Katalog", "#katalog"],
  ["Cara Pesan", "#cara-pesan"],
  ["Harga", "#harga"],
  ["Tentang Kami", "#tentang"],
  ["Contact", "#contact"],
];

export const ORDER_STEPS: ReadonlyArray<readonly [label: string, text: string]> = [
  ["Choose", "Pilih desain favoritmu"],
  ["Explore", "Lihat live demo undangan"],
  ["Share", "Kirim detail pernikahanmu"],
  ["Create", "Studio kami menyiapkannya"],
  ["Celebrate", "Terima link undanganmu"],
];
