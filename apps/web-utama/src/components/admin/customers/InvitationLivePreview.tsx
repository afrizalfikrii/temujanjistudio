import { useState } from "react";
import {
  STUDIO_MUSIC_OPTIONS,
  type CoupleRecord,
  type PackageFeatureFlags,
} from "../../../types/customer";
import type { OrderRecord } from "../../../types/order";
import type { StoryDraftItem } from "./StoryTimelineEditor";

interface InvitationLivePreviewProps {
  order?: OrderRecord;
  couple?: CoupleRecord | null;
  openingText: string;
  quoteText: string;
  closingText: string;
  storyItems: StoryDraftItem[];
  features: PackageFeatureFlags;
  musicTrack: string;
  gift: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    giftAddress: string;
    giftMapsUrl: string;
  };
}

export function InvitationLivePreview({
  order,
  couple,
  openingText,
  quoteText,
  closingText,
  storyItems,
  features,
  musicTrack,
  gift,
}: InvitationLivePreviewProps) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");

  const brideName =
    couple?.bride_nickname?.trim() ||
    couple?.bride_full_name?.split(" ")[0] ||
    "Mempelai Wanita";
  const groomName =
    couple?.groom_nickname?.trim() ||
    couple?.groom_full_name?.split(" ")[0] ||
    "Mempelai Pria";

  const selectedMusic = STUDIO_MUSIC_OPTIONS.find((m) => m.id === musicTrack);

  const invitationsBaseUrl = (
    import.meta.env.VITE_INVITATIONS_URL?.trim() ||
    (import.meta.env.DEV ? "http://localhost:5174" : "")
  ).replace(/\/+$/, "");
  const liveUrl =
    order?.order_status === "published" && order.invitation_slug
      ? `${invitationsBaseUrl}/${order.template_slug}/${order.invitation_slug}`
      : null;

  return (
    <aside className="border border-[#c8b28d]/70 bg-[#f8f6f1] p-5 xl:sticky xl:top-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9e0d5] pb-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
            Pratinjau Langsung
          </p>
          <p className="mt-0.5 text-xs text-[#5c5249]">
            Berubah otomatis saat Anda mengetik atau menggeser urutan.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={`cursor-pointer border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              device === "mobile"
                ? "border-[#40362f] bg-[#40362f] text-[#f8f6f1]"
                : "border-[#e9e0d5] text-[#40362f]"
            }`}
          >
            HP
          </button>
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={`cursor-pointer border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              device === "desktop"
                ? "border-[#40362f] bg-[#40362f] text-[#f8f6f1]"
                : "border-[#e9e0d5] text-[#40362f]"
            }`}
          >
            Lebar
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-center bg-[#e9e0d5]/45 p-3">
        <div
          className={`w-full border border-[#d9cebf] bg-[#f8f6f1] p-5 text-[#28231f] shadow-sm transition-all ${
            device === "mobile" ? "max-w-[340px]" : "max-w-full"
          }`}
        >
          <div className="border-b border-[#e9e0d5] pb-4 text-center">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
              {order?.template_slug?.toUpperCase() ?? "TEMU JANJI"}
            </p>
            <h3 className="mt-2 font-['Italiana',serif] text-3xl text-[#28231f]">
              {brideName} &amp; {groomName}
            </h3>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-[9px] uppercase tracking-[0.12em] text-[#5c5249]">
              <span className="border border-[#e9e0d5] px-2 py-0.5">
                Musik: {selectedMusic ? selectedMusic.label.split("—")[0].trim() : "Mati"}
              </span>
              {features.showCountdown && (
                <span className="border border-[#e9e0d5] px-2 py-0.5">Countdown</span>
              )}
              {features.showRsvp && (
                <span className="border border-[#e9e0d5] px-2 py-0.5">RSVP</span>
              )}
              {features.showWishes && (
                <span className="border border-[#e9e0d5] px-2 py-0.5">Ucapan</span>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-4 text-xs leading-relaxed">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                Pembuka
              </p>
              <p className="mt-1 whitespace-pre-wrap text-[#40362f]">
                {openingText.trim() || "Belum ada kata pembuka."}
              </p>
            </div>

            {quoteText.trim() && (
              <blockquote className="border-l-2 border-[#c8b28d] bg-[#f1ede5]/70 px-3 py-2 italic text-[#40362f]">
                “{quoteText.trim()}”
              </blockquote>
            )}

            <div className="border-t border-[#e9e0d5] pt-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                Kisah Cinta
              </p>
              {storyItems.length > 0 ? (
                <ol className="mt-2 space-y-2.5">
                  {storyItems.map((item, idx) => (
                    <li
                      key={item.id}
                      className="border-l border-[#c8b28d] pl-3"
                    >
                      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                        {item.year.trim() || `Momen ${idx + 1}`}
                      </span>
                      <p className="font-['Italiana',serif] text-base text-[#28231f]">
                        {item.title.trim() || "Judul Momen"}
                      </p>
                      {item.description.trim() && (
                        <p className="text-[11px] text-[#5c5249]">
                          {item.description.trim()}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1 text-[11px] text-[#5c5249]">
                  {couple?.story?.trim() || "Belum ada cerita pasangan."}
                </p>
              )}
            </div>

            {features.showGift && (
              <div className="border-t border-[#e9e0d5] pt-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                  Hadiah Digital
                </p>
                <div className="mt-1.5 border border-[#e9e0d5] bg-[#f1ede5]/60 p-3">
                  <p className="text-[10px] font-semibold uppercase text-[#8e8175]">
                    {gift.bankName.trim() || "Nama Bank"}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#28231f]">
                    {gift.accountNumber.trim() || "Nomor Rekening"}
                  </p>
                  <p className="text-[11px] text-[#5c5249]">
                    {gift.accountHolder.trim() || "Atas Nama"}
                  </p>
                  {(gift.giftAddress.trim() || gift.giftMapsUrl.trim()) && (
                    <div className="mt-2 border-t border-[#e9e0d5] pt-2 text-[11px] text-[#5c5249]">
                      {gift.giftAddress.trim() && <p>{gift.giftAddress.trim()}</p>}
                      {gift.giftMapsUrl.trim() && (
                        <p className="mt-0.5 underline">Buka Google Maps</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-[#e9e0d5] pt-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                Penutup
              </p>
              <p className="mt-1 whitespace-pre-wrap text-[#40362f]">
                {closingText.trim() || "Belum ada ucapan penutup."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {liveUrl && (
        <div className="mt-3 flex justify-end">
          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="button button-outline px-4 py-2 text-[10px]"
          >
            Buka Undangan Asli
          </a>
        </div>
      )}
    </aside>
  );
}
