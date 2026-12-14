import type { FormDraftState } from "./types";

interface StepCoupleProps {
  draft: FormDraftState;
  supportsInstagram: boolean;
  onUpdateField: <K extends keyof FormDraftState>(
    key: K,
    value: FormDraftState[K],
  ) => void;
  onUpdateInstagram: (side: "bride" | "groom", value: string) => void;
}

export function StepCouple({
  draft,
  supportsInstagram,
  onUpdateField,
  onUpdateInstagram,
}: StepCoupleProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 1 · Data Mempelai
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Identitas Kedua Mempelai
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Isi nama lengkap dan nama panggilan yang akan tampil di sampul dan
          bagian profil undangan. Kolom bertanda <span className="font-semibold text-[#8c4338]">*</span> wajib diisi.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Mempelai Wanita */}
        <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <p className="border-b border-[#e9e0d5] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
            Mempelai Wanita
          </p>

          <div>
            <label
              htmlFor="cf-bride-full"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Lengkap <span className="text-[#8c4338]">* Wajib</span>
            </label>
            <input
              id="cf-bride-full"
              type="text"
              required
              value={draft.brideFullName}
              onChange={(e) => onUpdateField("brideFullName", e.target.value)}
              placeholder="Contoh: Nadira Putri Kusuma, S.Kom."
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-xs text-[#8e8175]">
              Boleh menyertakan gelar jika ingin ditampilkan di profil mempelai.
            </p>
          </div>

          <div>
            <label
              htmlFor="cf-bride-nick"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Panggilan <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-bride-nick"
              type="text"
              value={draft.brideNickname}
              onChange={(e) => onUpdateField("brideNickname", e.target.value)}
              placeholder="Contoh: Nadira"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-xs text-[#8e8175]">
              Ditampilkan di judul sampul depan. Jika kosong, memakai kata pertama nama lengkap.
            </p>
          </div>

          {supportsInstagram && (
            <div>
              <label
                htmlFor="cf-bride-ig"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
              >
                Instagram Mempelai Wanita{" "}
                <span className="font-normal">(Opsional)</span>
              </label>
              <input
                id="cf-bride-ig"
                type="text"
                value={draft.familyInfo.bride_instagram ?? ""}
                onChange={(e) => onUpdateInstagram("bride", e.target.value)}
                placeholder="Contoh: @nadiraputri"
                className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
              />
            </div>
          )}
        </div>

        {/* Mempelai Pria */}
        <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <p className="border-b border-[#e9e0d5] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
            Mempelai Pria
          </p>

          <div>
            <label
              htmlFor="cf-groom-full"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Lengkap <span className="text-[#8c4338]">* Wajib</span>
            </label>
            <input
              id="cf-groom-full"
              type="text"
              required
              value={draft.groomFullName}
              onChange={(e) => onUpdateField("groomFullName", e.target.value)}
              placeholder="Contoh: Fajar Ramadhan Pratama"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-xs text-[#8e8175]">
              Boleh menyertakan gelar jika ingin ditampilkan di profil mempelai.
            </p>
          </div>

          <div>
            <label
              htmlFor="cf-groom-nick"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Panggilan <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-groom-nick"
              type="text"
              value={draft.groomNickname}
              onChange={(e) => onUpdateField("groomNickname", e.target.value)}
              placeholder="Contoh: Fajar"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-xs text-[#8e8175]">
              Ditampilkan di judul sampul depan. Jika kosong, memakai kata pertama nama lengkap.
            </p>
          </div>

          {supportsInstagram && (
            <div>
              <label
                htmlFor="cf-groom-ig"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
              >
                Instagram Mempelai Pria{" "}
                <span className="font-normal">(Opsional)</span>
              </label>
              <input
                id="cf-groom-ig"
                type="text"
                value={draft.familyInfo.groom_instagram ?? ""}
                onChange={(e) => onUpdateInstagram("groom", e.target.value)}
                placeholder="Contoh: @fajarpratama"
                className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
