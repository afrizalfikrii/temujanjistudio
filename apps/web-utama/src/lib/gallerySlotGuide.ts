export interface GalleryOrderableItem {
  id: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export const GALLERY_ROLE_GUIDE = [
  { slot: "Foto #1 (Cover)", desc: "Sampul Utama (Hero) & Mempelai Wanita" },
  { slot: "Foto #2", desc: "Mempelai Pria & Foto Kisah Cinta" },
  { slot: "Foto #3", desc: "Foto Penutup (Closing)" },
  { slot: "Foto #4 – #12", desc: "Galeri Undangan" },
] as const;

export function getGalleryRoleLabel(position: number): string {
  switch (position) {
    case 1:
      return "Sampul & Mempelai Wanita";
    case 2:
      return "Mempelai Pria & Kisah Cinta";
    case 3:
      return "Foto Penutup";
    default:
      return "Galeri Undangan";
  }
}

/**
 * Mengurutkan foto sesuai urutan tampil di undangan publik
 * (cover paling depan, lalu display_order naik) dan memetakan peran tiap foto.
 */
export function buildGalleryRoleMap<T extends GalleryOrderableItem>(
  photos: readonly T[],
): Map<string, { position: number; roleLabel: string }> {
  const sorted = [...photos].sort((a, b) => {
    if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    return (a.created_at ?? "").localeCompare(b.created_at ?? "");
  });

  const map = new Map<string, { position: number; roleLabel: string }>();
  sorted.forEach((photo, idx) => {
    const position = idx + 1;
    map.set(photo.id, {
      position,
      roleLabel: getGalleryRoleLabel(position),
    });
  });
  return map;
}
