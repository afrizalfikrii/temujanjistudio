/**
 * Membaca nama tamu dari parameter URL (?to=..., ?kepada=..., atau ?guest=...).
 */
export function getGuestNameFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw =
      params.get("to") ?? params.get("kepada") ?? params.get("guest") ?? "";
    const normalized = raw.replace(/\s+/g, " ").trim().slice(0, 80);
    return normalized.length > 0 ? normalized : null;
  } catch {
    return null;
  }
}
