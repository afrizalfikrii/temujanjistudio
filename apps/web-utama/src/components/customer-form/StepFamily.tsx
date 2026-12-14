import type { FamilyInfoContent } from "@temu-janji/shared";
import { FamilyOrderFields } from "../shared/FamilyOrderFields";
import type { FormDraftState } from "./types";

interface StepFamilyProps {
  draft: FormDraftState;
  onUpdateField: <K extends keyof FormDraftState>(
    key: K,
    value: FormDraftState[K],
  ) => void;
  onUpdateFamilyInfo: (next: FamilyInfoContent) => void;
}

export function StepFamily({
  draft,
  onUpdateField,
  onUpdateFamilyInfo,
}: StepFamilyProps) {
  const brideParentsPreview =
    [draft.brideFatherName.trim(), draft.brideMotherName.trim()]
      .filter(Boolean)
      .join(" & ") || "Bapak ... & Ibu ...";
  const groomParentsPreview =
    [draft.groomFatherName.trim(), draft.groomMotherName.trim()]
      .filter(Boolean)
      .join(" & ") || "Bapak ... & Ibu ...";

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 2 · Informasi Keluarga
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Orang Tua &amp; Urutan Anak
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Isi nama orang tua dan pilih urutan anak dalam keluarga. Teks seperti{" "}
          <em>&ldquo;Putri pertama dari&rdquo;</em> atau{" "}
          <em>&ldquo;Putra kedua dari&rdquo;</em> akan dibuat otomatis.
        </p>
      </div>

      {/* Nama Orang Tua */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <p className="border-b border-[#e9e0d5] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
            Orang Tua Mempelai Wanita
          </p>
          <div>
            <label
              htmlFor="cf-bride-father"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Ayah <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-bride-father"
              type="text"
              value={draft.brideFatherName}
              onChange={(e) => onUpdateField("brideFatherName", e.target.value)}
              placeholder="Contoh: Bapak Hendra Kusuma"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="cf-bride-mother"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Ibu <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-bride-mother"
              type="text"
              value={draft.brideMotherName}
              onChange={(e) => onUpdateField("brideMotherName", e.target.value)}
              placeholder="Contoh: Ibu Ratna Sari"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
          <p className="border-b border-[#e9e0d5] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
            Orang Tua Mempelai Pria
          </p>
          <div>
            <label
              htmlFor="cf-groom-father"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Ayah <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-groom-father"
              type="text"
              value={draft.groomFatherName}
              onChange={(e) => onUpdateField("groomFatherName", e.target.value)}
              placeholder="Contoh: Bapak Budi Santoso"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="cf-groom-mother"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Ibu <span className="font-normal">(Opsional)</span>
            </label>
            <input
              id="cf-groom-mother"
              type="text"
              value={draft.groomMotherName}
              onChange={(e) => onUpdateField("groomMotherName", e.target.value)}
              placeholder="Contoh: Ibu Sri Wahyuni"
              className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Urutan Anak & Jenis Kelamin (dengan preview langsung) */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#40362f]">
          Urutan Anak dalam Keluarga (Opsional)
        </p>
        <FamilyOrderFields
          value={draft.familyInfo}
          onChange={onUpdateFamilyInfo}
          brideParentsPreview={brideParentsPreview}
          groomParentsPreview={groomParentsPreview}
          showInstagram={false}
        />
      </div>
    </div>
  );
}
