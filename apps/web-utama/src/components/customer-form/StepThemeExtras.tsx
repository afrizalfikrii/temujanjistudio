import type { InvitationExtrasContent } from "@temu-janji/shared";
import { TEMPLATE_LABEL_MAP, type TemplateSlug } from "../../types/order";

interface StepThemeExtrasProps {
  templateSlug?: TemplateSlug;
  extras: InvitationExtrasContent;
  supportsHashtag: boolean;
  supportsPusakaIntro: boolean;
  onUpdateExtra: (field: keyof InvitationExtrasContent, value: string) => void;
}

export function StepThemeExtras({
  templateSlug,
  extras,
  supportsHashtag,
  supportsPusakaIntro,
  onUpdateExtra,
}: StepThemeExtrasProps) {
  const themeLabel = templateSlug
    ? TEMPLATE_LABEL_MAP[templateSlug]
    : "Undangan Anda";

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 6 · Informasi Tambahan ({themeLabel})
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Batas RSVP &amp; Detail Tema
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Seluruh kolom di langkah ini bersifat <strong>opsional</strong>. Hanya
          pengaturan yang relevan dengan tema <strong>{themeLabel}</strong>{" "}
          yang ditampilkan di sini.
        </p>
      </div>

      <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
        <div>
          <label
            htmlFor="cf-rsvp-deadline"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Batas Waktu Konfirmasi Kehadiran / RSVP{" "}
            <span className="font-normal">(Opsional)</span>
          </label>
          <input
            id="cf-rsvp-deadline"
            type="text"
            value={extras.rsvp_deadline ?? ""}
            onChange={(e) => onUpdateExtra("rsvp_deadline", e.target.value)}
            placeholder="Contoh: 10 November 2026"
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
          />
          <p className="mt-1 text-xs text-[#8e8175]">
            Ditampilkan pada bagian RSVP sebagai pengingat bagi tamu undangan.
          </p>
        </div>

        {supportsHashtag && (
          <div className="border-t border-[#e9e0d5] pt-4">
            <label
              htmlFor="cf-hashtag"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Hashtag Pernikahan{" "}
              <span className="font-normal">(Opsional · Khusus {themeLabel})</span>
            </label>
            <input
              id="cf-hashtag"
              type="text"
              value={extras.hashtag ?? ""}
              onChange={(e) => onUpdateExtra("hashtag", e.target.value)}
              placeholder="Contoh: #NADIRAFAJAR2026"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-xs text-[#8e8175]">
              Jika dikosongkan, hashtag dibuat otomatis dari nama panggilan
              kedua mempelai.
            </p>
          </div>
        )}

        {supportsPusakaIntro && (
          <div className="space-y-4 border-t border-[#e9e0d5] pt-4">
            <div>
              <label
                htmlFor="cf-intro-greeting"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
              >
                Salam Pembuka{" "}
                <span className="font-normal">(Opsional · Khusus PUSAKA)</span>
              </label>
              <input
                id="cf-intro-greeting"
                type="text"
                value={extras.intro_greeting ?? ""}
                onChange={(e) =>
                  onUpdateExtra("intro_greeting", e.target.value)
                }
                placeholder="Contoh: Rahayu · Assalamu'alaikum Wr. Wb."
                className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="cf-quote-translation"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
              >
                Arti / Terjemahan Kutipan{" "}
                <span className="font-normal">(Opsional · Khusus PUSAKA)</span>
              </label>
              <textarea
                id="cf-quote-translation"
                rows={2}
                value={extras.intro_quote_translation ?? ""}
                onChange={(e) =>
                  onUpdateExtra("intro_quote_translation", e.target.value)
                }
                placeholder="Tuliskan arti atau terjemahan bahasa Indonesia dari kutipan pembuka (jika kutipan memakai bahasa Jawa/Arab)."
                className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
