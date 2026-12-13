export interface StudioMusicTrack {
  id: string;
  label: string;
  filePath: string;
  suggestedFor: string;
}

export const STUDIO_MUSIC_TRACKS: readonly StudioMusicTrack[] = [
  {
    id: "romantic-piano",
    label: "Romantic Piano — Instrumental",
    filePath: "/audio/romantic-piano.mp3",
    suggestedFor: "CLASSIQUE, TENDRE, MONOGRAPH",
  },
  {
    id: "acoustic-warmth",
    label: "Acoustic Warmth — Gitar & Strings",
    filePath: "/audio/acoustic-warmth.mp3",
    suggestedFor: "VERDANT, TENDRE",
  },
  {
    id: "classic-strings",
    label: "Classic Strings — Orkestra Lembut",
    filePath: "/audio/classic-strings.mp3",
    suggestedFor: "PRESTIGE, CLASSIQUE",
  },
  {
    id: "javanese-gamelan",
    label: "Gamelan Jawa — Instrumental Lembut",
    filePath: "/audio/javanese-gamelan.ogg",
    suggestedFor: "PUSAKA",
  },
];

export function resolveMusicUrl(trackId?: string | null): string | undefined {
  const cleaned = trackId?.trim();
  if (!cleaned) return undefined;

  const found = STUDIO_MUSIC_TRACKS.find((track) => track.id === cleaned);
  if (found) return found.filePath;

  if (cleaned.startsWith("https://")) {
    return cleaned;
  }

  return undefined;
}
