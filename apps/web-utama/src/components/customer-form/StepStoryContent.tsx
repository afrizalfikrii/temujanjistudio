import {
  StoryTimelineEditor,
  type StoryDraftItem,
} from "../admin/customers/StoryTimelineEditor";
import type { FormDraftState } from "./types";

interface StepStoryContentProps {
  draft: FormDraftState;
  onUpdateField: <K extends keyof FormDraftState>(
    key: K,
    value: FormDraftState[K],
  ) => void;
  onUpdateStoryItems: (items: StoryDraftItem[]) => void;
}

export function StepStoryContent({
  draft,
  onUpdateField,
  onUpdateStoryItems,
}: StepStoryContentProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 4 · Kisah Cinta &amp; Konten Undangan
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Cerita, Kutipan &amp; Hadiah
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Semua kolom di halaman ini bersifat <strong>opsional</strong>. Jika
          dibiarkan kosong, undangan akan memakai teks bawaan yang elegan dari
          tema.
        </p>
      </div>

      {/* Cerita Singkat + Timeline Opsional */}
      <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
        <div>
          <label
            htmlFor="cf-story"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Cerita Singkat Perjalanan Cinta{" "}
            <span className="font-normal">(Opsional)</span>
          </label>
          <textarea
            id="cf-story"
            rows={3}
            value={draft.story}
            onChange={(e) => onUpdateField("story", e.target.value)}
            placeholder="Ceritakan secara singkat awal perkenalan hingga memutuskan menikah..."
            className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
          />
          <p className="mt-1 text-xs text-[#8e8175]">
            Jika Anda ingin membagi kisah menjadi beberapa tahun/bab (misal
            2020, 2023, 2026), isi bagian Timeline di bawah ini.
          </p>
        </div>

        <div className="border-t border-[#e9e0d5] pt-4">
          <StoryTimelineEditor
            items={draft.storyItems}
            onChange={onUpdateStoryItems}
          />
        </div>
      </div>

      {/* Kata Pembuka, Kutipan, Penutup */}
      <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
        <p className="border-b border-[#e9e0d5] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
          Teks Undangan (Opsional)
        </p>

        <div>
          <label
            htmlFor="cf-opening"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Kata Pembuka
          </label>
          <textarea
            id="cf-opening"
            rows={3}
            value={draft.openingText}
            onChange={(e) => onUpdateField("openingText", e.target.value)}
            placeholder="Contoh: Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir memberikan doa restu..."
            className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="cf-quote"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Kutipan / Ayat / Doa
          </label>
          <textarea
            id="cf-quote"
            rows={2}
            value={draft.quoteText}
            onChange={(e) => onUpdateField("quoteText", e.target.value)}
            placeholder="Contoh: QS. Ar-Rum: 21 atau kutipan cinta pilihan Anda"
            className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="cf-closing"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Kata Penutup
          </label>
          <textarea
            id="cf-closing"
            rows={2}
            value={draft.closingText}
            onChange={(e) => onUpdateField("closingText", e.target.value)}
            placeholder="Contoh: Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir."
            className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Hadiah Digital & Alamat Kirim Kado */}
      <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
        <div className="border-b border-[#e9e0d5] pb-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
            Hadiah Digital &amp; Alamat Kirim Kado (Opsional)
          </p>
          <p className="mt-1 text-xs text-[#8e8175]">
            Kosongkan jika tidak ingin menampilkan nomor rekening atau alamat kado.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="cf-gift-bank"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Bank / E-Wallet
            </label>
            <input
              id="cf-gift-bank"
              type="text"
              value={draft.giftBankName}
              onChange={(e) => onUpdateField("giftBankName", e.target.value)}
              placeholder="Contoh: Bank BCA / GoPay"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cf-gift-number"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nomor Rekening / HP
            </label>
            <input
              id="cf-gift-number"
              type="text"
              inputMode="numeric"
              value={draft.giftAccountNumber}
              onChange={(e) =>
                onUpdateField("giftAccountNumber", e.target.value)
              }
              placeholder="Contoh: 1234567890"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cf-gift-holder"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Atas Nama
            </label>
            <input
              id="cf-gift-holder"
              type="text"
              value={draft.giftAccountHolder}
              onChange={(e) =>
                onUpdateField("giftAccountHolder", e.target.value)
              }
              placeholder="Contoh: a.n. Nadira Putri"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cf-gift-address"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Alamat Kirim Kado Fisik
            </label>
            <textarea
              id="cf-gift-address"
              rows={2}
              value={draft.giftAddress}
              onChange={(e) => onUpdateField("giftAddress", e.target.value)}
              placeholder="Contoh: Jl. Melati No. 8, Kec. Banjarsari, Surakarta"
              className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cf-gift-maps"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Link Google Maps Alamat Kado
            </label>
            <input
              id="cf-gift-maps"
              type="url"
              value={draft.giftMapsUrl}
              onChange={(e) => onUpdateField("giftMapsUrl", e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
