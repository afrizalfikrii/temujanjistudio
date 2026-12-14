/**
 * Data katalog template undangan digital Temu Janji Studio.
 * Untuk menambah atau mengubah informasi template, edit daftar di bawah ini.
 */

export interface TemplateItem {
  id: string;
  name: string;
  type: string;
  description: string;
  price: string;
  className: string;
  initials: string;
  /** Diubah menjadi true saat host/domain aplikasi demo sudah terhubung ke URL publik pada demoUrl. */
  demoAvailable: boolean;
  demoUrl?: string;
  previewImageUrl: string;
  previewImageSrcSet?: string;
  previewImageAlt: string;
}

const INVITATIONS_BASE_URL = (
  import.meta.env.VITE_INVITATIONS_URL?.trim() ||
  (import.meta.env.DEV ? "http://localhost:5174" : "")
).replace(/\/+$/, "");

function buildDemoUrl(path: string): string {
  return INVITATIONS_BASE_URL ? `${INVITATIONS_BASE_URL}${path}` : path;
}

export const TEMPLATES: TemplateItem[] = [
  {
    id: "aurelia",
    name: "PRESTIGE",
    type: "Luxury Classic",
    description: "Kemewahan klasik dalam palet ivory dan champagne yang tak lekang waktu.",
    price: "Mulai dari Rp 79.000",
    className: "aurelia",
    initials: "A & R",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/prestige"),
    previewImageUrl: "/images/previews/prestige-800w.webp",
    previewImageSrcSet: "/images/previews/prestige-480w.webp 480w, /images/previews/prestige-800w.webp 800w",
    previewImageAlt: "Pratinjau tema PRESTIGE (Luxury Classic)",
  },
  {
    id: "elora",
    name: "VERDANT",
    type: "Botanical Minimalist",
    description: "Nuansa botanical yang tenang dengan detail alami dan komposisi minimal.",
    price: "Mulai dari Rp 79.000",
    className: "elora",
    initials: "E + D",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/verdant"),
    previewImageUrl: "/images/previews/verdant-800w.webp",
    previewImageSrcSet: "/images/previews/verdant-480w.webp 480w, /images/previews/verdant-800w.webp 800w",
    previewImageAlt: "Pratinjau tema VERDANT (Botanical Minimalist)",
  },
  {
    id: "modern-classic",
    name: "CLASSIQUE",
    type: "Modern Classic",
    description: "Perpaduan hangat warna forest, ivory, dan sentuhan emas klasik yang bersahaja.",
    price: "Mulai dari Rp 79.000",
    className: "modern-classic",
    initials: "A & B",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/classique"),
    previewImageUrl: "/images/previews/classique-800w.webp",
    previewImageSrcSet: "/images/previews/classique-480w.webp 480w, /images/previews/classique-800w.webp 800w",
    previewImageAlt: "Pratinjau tema CLASSIQUE (Modern Classic)",
  },
  {
    id: "roselle",
    name: "TENDRE",
    type: "Korean Romance",
    description: "Romansa lembut dengan blush tone, tipografi ringan, dan suasana dreamy.",
    price: "Mulai dari Rp 79.000",
    className: "roselle",
    initials: "R / J",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/tendre"),
    previewImageUrl: "/images/previews/tendre-800w.webp",
    previewImageSrcSet: "/images/previews/tendre-480w.webp 480w, /images/previews/tendre-800w.webp 800w",
    previewImageAlt: "Pratinjau tema TENDRE (Korean Romance)",
  },
  {
    id: "veloura",
    name: "MONOGRAPH",
    type: "Modern Editorial",
    description: "Berani dan modern, terinspirasi layout majalah mode kontemporer.",
    price: "Mulai dari Rp 79.000",
    className: "veloura",
    initials: "V 01",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/monograph"),
    previewImageUrl: "/images/previews/monograph-800w.webp",
    previewImageSrcSet: "/images/previews/monograph-480w.webp 480w, /images/previews/monograph-800w.webp 800w",
    previewImageAlt: "Pratinjau tema MONOGRAPH (Modern Editorial)",
  },
  {
    id: "sekar",
    name: "PUSAKA",
    type: "Contemporary Javanese",
    description: "Kehangatan tradisi Jawa dalam interpretasi yang bersih dan kontemporer.",
    price: "Mulai dari Rp 79.000",
    className: "sekar",
    initials: "S & A",
    demoAvailable: true,
    demoUrl: buildDemoUrl("/pusaka"),
    previewImageUrl: "/images/previews/pusaka-800w.webp",
    previewImageSrcSet: "/images/previews/pusaka-480w.webp 480w, /images/previews/pusaka-800w.webp 800w",
    previewImageAlt: "Pratinjau tema PUSAKA (Contemporary Javanese)",
  },
];
