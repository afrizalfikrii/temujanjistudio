import { useEffect, useState, type FormEvent } from "react";
import {
  getThemeFieldSupport,
  type FamilyInfoContent,
  type InvitationExtrasContent,
} from "@temu-janji/shared";
import { upsertInvitationContent } from "../../../lib/customers";
import { FamilyOrderFields } from "../../shared/FamilyOrderFields";
import {
  PACKAGE_TIER_PRESETS,
  STUDIO_MUSIC_OPTIONS,
  normalizeOptionalText,
  parseJsonObjectText,
  type CoupleRecord,
  type GiftContentInput,
  type InvitationContentRecord,
  type PackageFeatureFlags,
  type PackageTier,
} from "../../../types/customer";
import type { OrderRecord } from "../../../types/order";
import { InvitationLivePreview } from "./InvitationLivePreview";
import {
  StoryTimelineEditor,
  createStoryDraftId,
  type StoryDraftItem,
} from "./StoryTimelineEditor";

interface InvitationContentFormProps {
  orderId: string;
  order?: OrderRecord;
  couple?: CoupleRecord | null;
  invitationContent: InvitationContentRecord | null;
  onSaved: (updated: InvitationContentRecord) => void;
}

function prettyJson(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "{}";
  }
  return JSON.stringify(value, null, 2);
}

function extractGiftFields(content: Record<string, unknown> | null | undefined) {
  const rawGift =
    content && typeof content.gift === "object" && content.gift && !Array.isArray(content.gift)
      ? (content.gift as Record<string, unknown>)
      : {};
  const str = (key: string) => (typeof rawGift[key] === "string" ? rawGift[key] : "");
  return {
    bankName: str("bank_name"),
    accountNumber: str("account_number"),
    accountHolder: str("account_holder"),
    giftAddress: str("gift_address"),
    giftMapsUrl: str("gift_maps_url"),
  };
}

function extractStoryItems(
  content: Record<string, unknown> | null | undefined,
): StoryDraftItem[] {
  const raw = content && Array.isArray(content.story_items) ? content.story_items : [];
  return raw
    .map((item): StoryDraftItem | null => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const obj = item as Record<string, unknown>;
      const str = (k: string) => (typeof obj[k] === "string" ? obj[k] : "");
      return {
        id: createStoryDraftId(),
        year: str("year"),
        title: str("title"),
        description: str("description"),
      };
    })
    .filter((item): item is StoryDraftItem => item !== null);
}

function extractFamilyInfo(
  content: Record<string, unknown> | null | undefined,
): FamilyInfoContent {
  const raw =
    content &&
    typeof content.family_info === "object" &&
    content.family_info &&
    !Array.isArray(content.family_info)
      ? (content.family_info as FamilyInfoContent)
      : {};
  return { ...raw };
}

function extractExtras(
  content: Record<string, unknown> | null | undefined,
): InvitationExtrasContent {
  const raw =
    content &&
    typeof content.extras === "object" &&
    content.extras &&
    !Array.isArray(content.extras)
      ? (content.extras as InvitationExtrasContent)
      : {};
  return { ...raw };
}

function isValidOptionalHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function InvitationContentForm({
  orderId,
  order,
  couple,
  invitationContent,
  onSaved,
}: InvitationContentFormProps) {
  const [openingText, setOpeningText] = useState(
    invitationContent?.opening_text ?? "",
  );
  const [quoteText, setQuoteText] = useState(
    invitationContent?.quote_text ?? "",
  );
  const [closingText, setClosingText] = useState(
    invitationContent?.closing_text ?? "",
  );
  const [contentJsonText, setContentJsonText] = useState(
    prettyJson(invitationContent?.content),
  );
  const [themeSettingsJsonText, setThemeSettingsJsonText] = useState(
    prettyJson(invitationContent?.theme_settings),
  );
  const [musicTrack, setMusicTrack] = useState(() => {
    const raw = invitationContent?.theme_settings?.music_track;
    return typeof raw === "string" ? raw : "";
  });
  const [packageTier, setPackageTier] = useState<PackageTier>(() => {
    const raw = invitationContent?.theme_settings?.package_tier;
    return raw === "basic" || raw === "premium" || raw === "exclusive"
      ? raw
      : "premium";
  });
  const [features, setFeatures] = useState<PackageFeatureFlags>(() => {
    const raw = invitationContent?.theme_settings?.features as
      | Partial<PackageFeatureFlags>
      | undefined;
    return {
      showCountdown: raw?.showCountdown ?? true,
      showGift: raw?.showGift ?? true,
      showRsvp: raw?.showRsvp ?? true,
      showWishes: raw?.showWishes ?? true,
    };
  });
  const initialGift = extractGiftFields(invitationContent?.content);
  const [giftBankName, setGiftBankName] = useState(initialGift.bankName);
  const [giftAccountNumber, setGiftAccountNumber] = useState(initialGift.accountNumber);
  const [giftAccountHolder, setGiftAccountHolder] = useState(initialGift.accountHolder);
  const [giftAddress, setGiftAddress] = useState(initialGift.giftAddress);
  const [giftMapsUrl, setGiftMapsUrl] = useState(initialGift.giftMapsUrl);
  const [storyItems, setStoryItems] = useState<StoryDraftItem[]>(() =>
    extractStoryItems(invitationContent?.content),
  );
  const [familyInfo, setFamilyInfo] = useState<FamilyInfoContent>(() =>
    extractFamilyInfo(invitationContent?.content),
  );
  const [extras, setExtras] = useState<InvitationExtrasContent>(() =>
    extractExtras(invitationContent?.content),
  );

  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [showAdvancedJson, setShowAdvancedJson] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setOpeningText(invitationContent?.opening_text ?? "");
    setQuoteText(invitationContent?.quote_text ?? "");
    setClosingText(invitationContent?.closing_text ?? "");
    setContentJsonText(prettyJson(invitationContent?.content));
    setThemeSettingsJsonText(prettyJson(invitationContent?.theme_settings));
    const rawMusic = invitationContent?.theme_settings?.music_track;
    setMusicTrack(typeof rawMusic === "string" ? rawMusic : "");
    const rawTier = invitationContent?.theme_settings?.package_tier;
    setPackageTier(
      rawTier === "basic" || rawTier === "premium" || rawTier === "exclusive"
        ? rawTier
        : "premium",
    );
    const rawFeat = invitationContent?.theme_settings?.features as
      | Partial<PackageFeatureFlags>
      | undefined;
    setFeatures({
      showCountdown: rawFeat?.showCountdown ?? true,
      showGift: rawFeat?.showGift ?? true,
      showRsvp: rawFeat?.showRsvp ?? true,
      showWishes: rawFeat?.showWishes ?? true,
    });
    const nextGift = extractGiftFields(invitationContent?.content);
    setGiftBankName(nextGift.bankName);
    setGiftAccountNumber(nextGift.accountNumber);
    setGiftAccountHolder(nextGift.accountHolder);
    setGiftAddress(nextGift.giftAddress);
    setGiftMapsUrl(nextGift.giftMapsUrl);
    setStoryItems(extractStoryItems(invitationContent?.content));
    setFamilyInfo(extractFamilyInfo(invitationContent?.content));
    setExtras(extractExtras(invitationContent?.content));
  }, [invitationContent]);

  const syncThemeSettings = (patch: Record<string, unknown>) => {
    const parsed = parseJsonObjectText(themeSettingsJsonText, "Theme Settings JSONB");
    const baseObj: Record<string, unknown> = parsed.ok ? { ...parsed.value } : {};
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) {
        delete baseObj[key];
      } else {
        baseObj[key] = value;
      }
    }
    setThemeSettingsJsonText(JSON.stringify(baseObj, null, 2));
  };

  const handlePackageTierChange = (nextTier: PackageTier) => {
    setPackageTier(nextTier);
    const preset = PACKAGE_TIER_PRESETS[nextTier].features;
    setFeatures(preset);
    const nextMusic = nextTier === "basic" ? "" : musicTrack;
    if (nextTier === "basic") setMusicTrack("");
    syncThemeSettings({
      package_tier: nextTier,
      features: preset,
      music_track: nextMusic.trim() || undefined,
    });
  };

  const handleFeatureToggle = (key: keyof PackageFeatureFlags) => {
    const nextFeatures = { ...features, [key]: !features[key] };
    setFeatures(nextFeatures);
    syncThemeSettings({
      package_tier: packageTier,
      features: nextFeatures,
    });
  };

  const handleMusicTrackChange = (nextTrack: string) => {
    setMusicTrack(nextTrack);
    syncThemeSettings({
      music_track: nextTrack.trim() || undefined,
    });
  };

  const syncContentGift = (next: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    giftAddress: string;
    giftMapsUrl: string;
  }) => {
    const parsed = parseJsonObjectText(contentJsonText, "Content JSONB");
    const baseObj: Record<string, unknown> = parsed.ok ? { ...parsed.value } : {};
    const giftObj: GiftContentInput = {};
    if (next.bankName.trim()) giftObj.bank_name = next.bankName.trim();
    if (next.accountNumber.trim()) giftObj.account_number = next.accountNumber.trim();
    if (next.accountHolder.trim()) giftObj.account_holder = next.accountHolder.trim();
    if (next.giftAddress.trim()) giftObj.gift_address = next.giftAddress.trim();
    if (next.giftMapsUrl.trim()) giftObj.gift_maps_url = next.giftMapsUrl.trim();

    if (Object.keys(giftObj).length === 0) {
      delete baseObj.gift;
    } else {
      baseObj.gift = giftObj;
    }
    setContentJsonText(JSON.stringify(baseObj, null, 2));
  };

  const handleGiftFieldChange = (
    field: "bankName" | "accountNumber" | "accountHolder" | "giftAddress" | "giftMapsUrl",
    value: string,
  ) => {
    const next = {
      bankName: giftBankName,
      accountNumber: giftAccountNumber,
      accountHolder: giftAccountHolder,
      giftAddress,
      giftMapsUrl,
      [field]: value,
    };
    if (field === "bankName") setGiftBankName(value);
    if (field === "accountNumber") setGiftAccountNumber(value);
    if (field === "accountHolder") setGiftAccountHolder(value);
    if (field === "giftAddress") setGiftAddress(value);
    if (field === "giftMapsUrl") setGiftMapsUrl(value);
    syncContentGift(next);
  };

  const handleStoryItemsChange = (nextItems: StoryDraftItem[]) => {
    setStoryItems(nextItems);
    const parsed = parseJsonObjectText(contentJsonText, "Content JSONB");
    const baseObj: Record<string, unknown> = parsed.ok ? { ...parsed.value } : {};
    const cleaned = nextItems
      .filter((item) => item.title.trim() || item.description.trim())
      .map((item) => ({
        year: item.year.trim() || "Kisah Kami",
        title: item.title.trim() || "Momen Spesial",
        description: item.description.trim(),
      }));
    if (cleaned.length === 0) {
      delete baseObj.story_items;
    } else {
      baseObj.story_items = cleaned;
    }
    setContentJsonText(JSON.stringify(baseObj, null, 2));
  };

  const handleFamilyInfoChange = (nextFamily: FamilyInfoContent) => {
    setFamilyInfo(nextFamily);
    const parsed = parseJsonObjectText(contentJsonText, "Content JSONB");
    const baseObj: Record<string, unknown> = parsed.ok ? { ...parsed.value } : {};
    if (Object.keys(nextFamily).length === 0) {
      delete baseObj.family_info;
    } else {
      baseObj.family_info = nextFamily;
    }
    setContentJsonText(JSON.stringify(baseObj, null, 2));
  };

  const handleExtrasChange = (
    field: keyof InvitationExtrasContent,
    value: string,
  ) => {
    const nextExtras: InvitationExtrasContent = { ...extras };
    if (value.trim()) {
      nextExtras[field] = value;
    } else {
      delete nextExtras[field];
    }
    setExtras(nextExtras);
    const parsed = parseJsonObjectText(contentJsonText, "Content JSONB");
    const baseObj: Record<string, unknown> = parsed.ok ? { ...parsed.value } : {};
    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(nextExtras)) {
      if (typeof v === "string" && v.trim()) cleaned[k] = v.trim();
    }
    if (Object.keys(cleaned).length === 0) {
      delete baseObj.extras;
    } else {
      baseObj.extras = cleaned;
    }
    setContentJsonText(JSON.stringify(baseObj, null, 2));
  };

  const handleFormatJson = () => {
    setErrorMsg(null);
    const contentParsed = parseJsonObjectText(contentJsonText, "Content JSONB");
    if (!contentParsed.ok) {
      setErrorMsg(contentParsed.message);
      return;
    }

    const themeParsed = parseJsonObjectText(
      themeSettingsJsonText,
      "Theme Settings JSONB",
    );
    if (!themeParsed.ok) {
      setErrorMsg(themeParsed.message);
      return;
    }

    setContentJsonText(JSON.stringify(contentParsed.value, null, 2));
    setThemeSettingsJsonText(JSON.stringify(themeParsed.value, null, 2));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isValidOptionalHttpUrl(giftMapsUrl)) {
      setErrorMsg("Link Google Maps alamat kado harus diawali http:// atau https://.");
      return;
    }

    const parsedContent = parseJsonObjectText(contentJsonText, "Content JSONB");
    if (!parsedContent.ok) {
      setErrorMsg(parsedContent.message);
      return;
    }

    const parsedThemeSettings = parseJsonObjectText(
      themeSettingsJsonText,
      "Theme Settings JSONB",
    );
    if (!parsedThemeSettings.ok) {
      setErrorMsg(parsedThemeSettings.message);
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertInvitationContent(orderId, {
        opening_text: normalizeOptionalText(openingText),
        quote_text: normalizeOptionalText(quoteText),
        closing_text: normalizeOptionalText(closingText),
        content: parsedContent.value,
        theme_settings: parsedThemeSettings.value,
      });
      onSaved(saved);
      setSuccessMsg("Konten undangan dan pengaturan tema berhasil disimpan.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan konten undangan.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e9e0d5] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Tabel invitation_content (1:1 per Pesanan)
          </p>
          <h2 className="mt-1.5 text-3xl text-[#28231f]">Konten Undangan</h2>
          <p className="mt-1 text-xs text-[#8e8175]">
            Atur paket undangan, musik latar, fitur yang tampil, kisah cinta tahun ke
            tahun, serta teks pembuka, kutipan, dan penutup.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="button button-outline shrink-0 cursor-pointer px-4 py-2 text-[10px]"
        >
          {showPreview ? "Sembunyikan Pratinjau" : "Tampilkan Pratinjau Langsung"}
        </button>
      </div>

      <div
        className={
          showPreview
            ? "mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]"
            : "mt-6"
        }
      >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs leading-relaxed text-[#334629]"
          >
            {successMsg}
          </div>
        )}

        <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="content-package-tier"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Paket Undangan
              </label>
              <select
                id="content-package-tier"
                disabled={saving}
                value={packageTier}
                onChange={(e) => handlePackageTierChange(e.target.value as PackageTier)}
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              >
                {(Object.keys(PACKAGE_TIER_PRESETS) as PackageTier[]).map((tier) => (
                  <option key={tier} value={tier}>
                    {PACKAGE_TIER_PRESETS[tier].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="content-music-track"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Musik Latar Undangan (Opsional)
              </label>
              <select
                id="content-music-track"
                disabled={saving}
                value={musicTrack}
                onChange={(e) => handleMusicTrackChange(e.target.value)}
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              >
                <option value="">Tanpa Musik</option>
                {STUDIO_MUSIC_OPTIONS.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.label} (Cocok: {track.suggestedFor})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border border-[#e9e0d5] bg-white/70 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
              Fitur yang Ditampilkan di Undangan
            </p>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#28231f]">
              {(
                [
                  { key: "showCountdown", label: "Countdown Timer" },
                  { key: "showGift", label: "Hadiah Digital" },
                  { key: "showRsvp", label: "Form RSVP" },
                  { key: "showWishes", label: "Ucapan Tamu" },
                ] as const
              ).map((item) => (
                <label key={item.key} className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    disabled={saving}
                    checked={features[item.key]}
                    onChange={() => handleFeatureToggle(item.key)}
                    className="h-4 w-4 accent-[#40362f]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="content-opening"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Opening Text (Kata Pembuka)
            </label>
            <textarea
              id="content-opening"
              rows={3}
              disabled={saving}
              value={openingText}
              onChange={(e) => setOpeningText(e.target.value)}
              placeholder="Assalamu'alaikum Wr. Wb. / Salam sejahtera..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="content-quote"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Quote Text (Kutipan / Ayat)
            </label>
            <textarea
              id="content-quote"
              rows={3}
              disabled={saving}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Kutipan romantis atau doa pernikahan..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="content-closing"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Closing Text (Penutup)
            </label>
            <textarea
              id="content-closing"
              rows={3}
              disabled={saving}
              value={closingText}
              onChange={(e) => setClosingText(e.target.value)}
              placeholder="Ucapan terima kasih kepada para tamu..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
            />
          </div>

          <StoryTimelineEditor
            items={storyItems}
            disabled={saving}
            onChange={handleStoryItemsChange}
          />

          <div className="border-t border-[#e9e0d5] pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
              Urutan Anak, Keluarga &amp; Instagram Mempelai
            </p>
            <p className="mt-1 text-xs text-[#5c5249]">
              Atur keterangan urutan anak dan akun Instagram tanpa mengubah JSON manual.
            </p>
            <div className="mt-3">
              <FamilyOrderFields
                value={familyInfo}
                onChange={handleFamilyInfoChange}
                brideParentsPreview={
                  [couple?.bride_father_name, couple?.bride_mother_name]
                    .filter(Boolean)
                    .join(" & ") || "Bapak ... & Ibu ..."
                }
                groomParentsPreview={
                  [couple?.groom_father_name, couple?.groom_mother_name]
                    .filter(Boolean)
                    .join(" & ") || "Bapak ... & Ibu ..."
                }
                showInstagram={true}
                disabled={saving}
              />
            </div>
          </div>

          <div className="border-t border-[#e9e0d5] pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
              Pengaturan Tambahan &amp; Khusus Tema
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="content-rsvp-deadline"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Batas Waktu Konfirmasi RSVP
                </label>
                <input
                  id="content-rsvp-deadline"
                  type="text"
                  disabled={saving}
                  value={extras.rsvp_deadline ?? ""}
                  onChange={(e) => handleExtrasChange("rsvp_deadline", e.target.value)}
                  placeholder="Contoh: 10 November 2026"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              {getThemeFieldSupport(order?.template_slug).supportsHashtag && (
                <div>
                  <label
                    htmlFor="content-hashtag"
                    className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                  >
                    Hashtag Pernikahan (CLASSIQUE / PUSAKA)
                  </label>
                  <input
                    id="content-hashtag"
                    type="text"
                    disabled={saving}
                    value={extras.hashtag ?? ""}
                    onChange={(e) => handleExtrasChange("hashtag", e.target.value)}
                    placeholder="Contoh: #ARUNABANYU"
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                  />
                </div>
              )}
            </div>

            {getThemeFieldSupport(order?.template_slug).supportsPusakaIntro && (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="content-intro-greeting"
                    className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                  >
                    Salam Pembuka (Khusus PUSAKA)
                  </label>
                  <input
                    id="content-intro-greeting"
                    type="text"
                    disabled={saving}
                    value={extras.intro_greeting ?? ""}
                    onChange={(e) => handleExtrasChange("intro_greeting", e.target.value)}
                    placeholder="Contoh: Rahayu · Assalamu'alaikum Wr. Wb."
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                  />
                </div>
                <div>
                  <label
                    htmlFor="content-quote-translation"
                    className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                  >
                    Arti / Terjemahan Kutipan (Khusus PUSAKA)
                  </label>
                  <textarea
                    id="content-quote-translation"
                    rows={2}
                    disabled={saving}
                    value={extras.intro_quote_translation ?? ""}
                    onChange={(e) =>
                      handleExtrasChange("intro_quote_translation", e.target.value)
                    }
                    placeholder="Terjemahan atau makna kutipan pembuka"
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#e9e0d5] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                Hadiah Digital &amp; Alamat Kirim Kado (Opsional)
              </p>
              {!features.showGift && (
                <span className="text-[11px] text-[#8e8175]">
                  Catatan: centang Hadiah Digital di atas sedang nonaktif.
                </span>
              )}
            </div>

            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="content-gift-bank"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Nama Bank / E-Wallet
                </label>
                <input
                  id="content-gift-bank"
                  type="text"
                  disabled={saving}
                  value={giftBankName}
                  onChange={(e) => handleGiftFieldChange("bankName", e.target.value)}
                  placeholder="Contoh: Bank BCA / GoPay"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="content-gift-number"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Nomor Rekening / E-Wallet
                </label>
                <input
                  id="content-gift-number"
                  type="text"
                  disabled={saving}
                  value={giftAccountNumber}
                  onChange={(e) => handleGiftFieldChange("accountNumber", e.target.value)}
                  placeholder="Contoh: 1234567890"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="content-gift-holder"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Atas Nama Rekening
                </label>
                <input
                  id="content-gift-holder"
                  type="text"
                  disabled={saving}
                  value={giftAccountHolder}
                  onChange={(e) => handleGiftFieldChange("accountHolder", e.target.value)}
                  placeholder="Contoh: a.n. Nadira Putri"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="content-gift-address"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Alamat Kirim Kado Fisik
                </label>
                <textarea
                  id="content-gift-address"
                  rows={2}
                  disabled={saving}
                  value={giftAddress}
                  onChange={(e) => handleGiftFieldChange("giftAddress", e.target.value)}
                  placeholder="Alamat lengkap penerima kado + patokan/nomor HP jika perlu"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="content-gift-maps"
                  className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
                >
                  Link Google Maps Alamat Kado
                </label>
                <input
                  id="content-gift-maps"
                  type="url"
                  disabled={saving}
                  value={giftMapsUrl}
                  onChange={(e) => handleGiftFieldChange("giftMapsUrl", e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border border-[#e9e0d5] bg-[#f8f6f1]/70">
          <button
            type="button"
            aria-expanded={showAdvancedJson}
            onClick={() => setShowAdvancedJson((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left"
          >
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                Pengaturan Lanjutan (JSON)
              </span>
              <p className="mt-0.5 text-[11px] text-[#8e8175]">
                Opsional — otomatis terisi dari pilihan paket, musik, dan fitur di atas.
              </p>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#40362f]">
              {showAdvancedJson ? "Sembunyikan" : "Tampilkan"}
            </span>
          </button>

          {showAdvancedJson && (
            <div className="space-y-4 border-t border-[#e9e0d5] p-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleFormatJson}
                  className="button button-outline shrink-0 cursor-pointer"
                >
                  Rapikan JSON
                </button>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="border border-[#e9e0d5] bg-[#f8f6f1] p-5">
                  <label
                    htmlFor="content-jsonb"
                    className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                  >
                    Content JSONB (Harus JSON Object)
                  </label>
                  <p className="mt-1 text-[11px] text-[#8e8175]">
                    Contoh: <code>{`{"giftBank": "BCA", "hashtag": "#NADIRAFAJAR"}`}</code>
                  </p>
                  <textarea
                    id="content-jsonb"
                    rows={8}
                    disabled={saving}
                    value={contentJsonText}
                    onChange={(e) => setContentJsonText(e.target.value)}
                    spellCheck={false}
                    className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div className="border border-[#e9e0d5] bg-[#f8f6f1] p-5">
                  <label
                    htmlFor="theme-settings-jsonb"
                    className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                  >
                    Theme Settings JSONB (Harus JSON Object)
                  </label>
                  <p className="mt-1 text-[11px] text-[#8e8175]">
                    Contoh: <code>{`{"showRsvp": true, "showWishes": true}`}</code>
                  </p>
                  <textarea
                    id="theme-settings-jsonb"
                    rows={8}
                    disabled={saving}
                    value={themeSettingsJsonText}
                    onChange={(e) => setThemeSettingsJsonText(e.target.value)}
                    spellCheck={false}
                    className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Konten Undangan"}
          </button>
        </div>
      </form>

      {showPreview && (
        <InvitationLivePreview
          order={order}
          couple={couple}
          openingText={openingText}
          quoteText={quoteText}
          closingText={closingText}
          storyItems={storyItems}
          familyInfo={familyInfo}
          extras={extras}
          features={features}
          musicTrack={musicTrack}
          gift={{
            bankName: giftBankName,
            accountNumber: giftAccountNumber,
            accountHolder: giftAccountHolder,
            giftAddress,
            giftMapsUrl,
          }}
        />
      )}
      </div>
    </section>
  );
}
