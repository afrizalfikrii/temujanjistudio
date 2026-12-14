import { buildChildOrderLabel } from "@temu-janji/shared";
import {
  EVENT_TYPE_LABEL_MAP,
  formatEventDateLabel,
  type GalleryItemWithUrl,
} from "../../types/customer";
import type { EventDraft, FormDraftState } from "./types";

interface StepReviewConfirmProps {
  draft: FormDraftState;
  enabledEvents: EventDraft[];
  photos: GalleryItemWithUrl[];
  confirmed: boolean;
  onConfirmedChange: (checked: boolean) => void;
  onJumpToStep: (stepId: number) => void;
}

export function StepReviewConfirm({
  draft,
  enabledEvents,
  photos,
  confirmed,
  onConfirmedChange,
  onJumpToStep,
}: StepReviewConfirmProps) {
  const brideOrderText = draft.familyInfo.bride_child_order
    ? buildChildOrderLabel(
        draft.familyInfo.bride_gender ?? "female",
        draft.familyInfo.bride_child_order,
        draft.familyInfo.bride_child_order_custom,
      )
    : "Putri dari (Default)";

  const groomOrderText = draft.familyInfo.groom_child_order
    ? buildChildOrderLabel(
        draft.familyInfo.groom_gender ?? "male",
        draft.familyInfo.groom_child_order,
        draft.familyInfo.groom_child_order_custom,
      )
    : "Putra dari (Default)";

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 7 · Pemeriksaan &amp; Konfirmasi
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Periksa Ringkasan Data
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Pastikan seluruh data sudah sesuai. Tekan tombol{" "}
          <strong>Ubah</strong> pada bagian mana pun jika masih ada yang perlu
          diperbaiki sebelum mengirim.
        </p>
      </div>

      <div className="space-y-4">
        {/* 1. Mempelai */}
        <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
              1. Data Mempelai
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(1)}
              className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
            >
              Ubah
            </button>
          </div>
          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#8e8175]">Mempelai Wanita</p>
              <p className="font-medium text-[#28231f]">
                {draft.brideFullName || "—"}{" "}
                {draft.brideNickname ? `(${draft.brideNickname})` : ""}
              </p>
              {draft.familyInfo.bride_instagram && (
                <p className="text-xs text-[#5c5249]">
                  IG: {draft.familyInfo.bride_instagram}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-[#8e8175]">Mempelai Pria</p>
              <p className="font-medium text-[#28231f]">
                {draft.groomFullName || "—"}{" "}
                {draft.groomNickname ? `(${draft.groomNickname})` : ""}
              </p>
              {draft.familyInfo.groom_instagram && (
                <p className="text-xs text-[#5c5249]">
                  IG: {draft.familyInfo.groom_instagram}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 2. Keluarga */}
        <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
              2. Informasi Keluarga
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
            >
              Ubah
            </button>
          </div>
          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#8e8175]">Keluarga Wanita</p>
              <p className="text-xs text-[#5c5249]">
                {brideOrderText || "(Urutan anak disembunyikan)"}
              </p>
              <p className="font-medium text-[#28231f]">
                {[draft.brideFatherName, draft.brideMotherName]
                  .filter(Boolean)
                  .join(" & ") || "Belum diisi"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8e8175]">Keluarga Pria</p>
              <p className="text-xs text-[#5c5249]">
                {groomOrderText || "(Urutan anak disembunyikan)"}
              </p>
              <p className="font-medium text-[#28231f]">
                {[draft.groomFatherName, draft.groomMotherName]
                  .filter(Boolean)
                  .join(" & ") || "Belum diisi"}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Jadwal Acara */}
        <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
              3. Jadwal &amp; Lokasi ({enabledEvents.length} Acara)
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(3)}
              className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
            >
              Ubah
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-[#40362f]">
            {enabledEvents.map((ev) => (
              <li key={ev.event_type} className="leading-relaxed">
                <strong className="text-[#28231f]">
                  {ev.event_name || EVENT_TYPE_LABEL_MAP[ev.event_type]}
                </strong>{" "}
                — {formatEventDateLabel(ev.event_date)}
                {ev.start_time ? ` · ${ev.start_time}` : ""}
                {ev.venue_name ? ` · ${ev.venue_name}` : ""}
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Kisah & Konten */}
        <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
              4. Kisah Cinta, Konten &amp; Hadiah
            </h3>
            <button
              type="button"
              onClick={() => onJumpToStep(4)}
              className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
            >
              Ubah
            </button>
          </div>
          <div className="mt-3 space-y-1.5 text-xs text-[#40362f]">
            <p>
              <strong>Timeline kisah:</strong>{" "}
              {draft.storyItems.length > 0
                ? `${draft.storyItems.length} bab`
                : draft.story.trim()
                  ? "Cerita singkat terisi"
                  : "Memakai bawaan tema"}
            </p>
            <p>
              <strong>Hadiah digital:</strong>{" "}
              {draft.giftBankName.trim() || draft.giftAccountNumber.trim()
                ? `${draft.giftBankName || "-"} · ${draft.giftAccountNumber || "-"}`
                : "Tidak diisi"}
            </p>
            <p>
              <strong>Alamat kado fisik:</strong>{" "}
              {draft.giftAddress.trim() ? draft.giftAddress.trim() : "Tidak diisi"}
            </p>
          </div>
        </section>

        {/* 5. Galeri & 6. Tambahan */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
                5. Galeri Foto
              </h3>
              <button
                type="button"
                onClick={() => onJumpToStep(5)}
                className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
              >
                Ubah
              </button>
            </div>
            <p className="mt-3 text-xs text-[#40362f]">
              {photos.length} foto terunggah
            </p>
          </section>

          <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
                6. Tambahan Tema
              </h3>
              <button
                type="button"
                onClick={() => onJumpToStep(6)}
                className="min-h-[36px] cursor-pointer px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
              >
                Ubah
              </button>
            </div>
            <div className="mt-3 space-y-1 text-xs text-[#40362f]">
              <p>
                <strong>Batas RSVP:</strong>{" "}
                {draft.extras.rsvp_deadline?.trim() || "Tidak diisi"}
              </p>
              {draft.extras.hashtag && (
                <p>
                  <strong>Hashtag:</strong> {draft.extras.hashtag}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      <label className="flex min-h-[52px] cursor-pointer items-start gap-3 border border-[#c8b28d] bg-[#f8f6f1] p-4 text-sm leading-relaxed text-[#40362f]">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => onConfirmedChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#40362f]"
        />
        <span>
          Saya memastikan seluruh data mempelai, keluarga, acara, dan konten di
          atas sudah benar serta siap diproses oleh tim{" "}
          <strong>Temu Janji Studio</strong>.
        </span>
      </label>
    </div>
  );
}
