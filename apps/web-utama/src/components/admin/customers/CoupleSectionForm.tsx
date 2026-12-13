import { useEffect, useState, type FormEvent } from "react";
import { upsertCouple } from "../../../lib/customers";
import {
  normalizeOptionalText,
  type CoupleRecord,
} from "../../../types/customer";

interface CoupleSectionFormProps {
  orderId: string;
  couple: CoupleRecord | null;
  onSaved: (updated: CoupleRecord) => void;
}

export function CoupleSectionForm({
  orderId,
  couple,
  onSaved,
}: CoupleSectionFormProps) {
  const [brideFullName, setBrideFullName] = useState(
    couple?.bride_full_name ?? "",
  );
  const [brideNickname, setBrideNickname] = useState(
    couple?.bride_nickname ?? "",
  );
  const [brideFatherName, setBrideFatherName] = useState(
    couple?.bride_father_name ?? "",
  );
  const [brideMotherName, setBrideMotherName] = useState(
    couple?.bride_mother_name ?? "",
  );

  const [groomFullName, setGroomFullName] = useState(
    couple?.groom_full_name ?? "",
  );
  const [groomNickname, setGroomNickname] = useState(
    couple?.groom_nickname ?? "",
  );
  const [groomFatherName, setGroomFatherName] = useState(
    couple?.groom_father_name ?? "",
  );
  const [groomMotherName, setGroomMotherName] = useState(
    couple?.groom_mother_name ?? "",
  );

  const [story, setStory] = useState(couple?.story ?? "");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setBrideFullName(couple?.bride_full_name ?? "");
    setBrideNickname(couple?.bride_nickname ?? "");
    setBrideFatherName(couple?.bride_father_name ?? "");
    setBrideMotherName(couple?.bride_mother_name ?? "");
    setGroomFullName(couple?.groom_full_name ?? "");
    setGroomNickname(couple?.groom_nickname ?? "");
    setGroomFatherName(couple?.groom_father_name ?? "");
    setGroomMotherName(couple?.groom_mother_name ?? "");
    setStory(couple?.story ?? "");
  }, [couple]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (brideFullName.trim().length < 2) {
      setErrorMsg("Nama lengkap mempelai wanita wajib diisi (min. 2 karakter).");
      return;
    }

    if (groomFullName.trim().length < 2) {
      setErrorMsg("Nama lengkap mempelai pria wajib diisi (min. 2 karakter).");
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertCouple(orderId, {
        bride_full_name: brideFullName.trim(),
        bride_nickname: normalizeOptionalText(brideNickname),
        bride_father_name: normalizeOptionalText(brideFatherName),
        bride_mother_name: normalizeOptionalText(brideMotherName),
        groom_full_name: groomFullName.trim(),
        groom_nickname: normalizeOptionalText(groomNickname),
        groom_father_name: normalizeOptionalText(groomFatherName),
        groom_mother_name: normalizeOptionalText(groomMotherName),
        story: normalizeOptionalText(story),
      });
      onSaved(saved);
      setSuccessMsg("Data pasangan pengantin berhasil disimpan.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan data pasangan.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6 sm:p-8">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
          Tabel couples (1:1 per Pesanan)
        </p>
        <h2 className="mt-1.5 text-3xl text-[#28231f]">Data Pasangan Mempelai</h2>
        <p className="mt-1 text-xs text-[#8e8175]">
          {couple
            ? "Data pasangan sudah tersedia dan siap diperbarui."
            : "Belum ada data pasangan tersimpan. Lengkapi kolom di bawah lalu simpan."}
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-6">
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

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Mempelai Wanita */}
          <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
            <p className="border-b border-[#e9e0d5] pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
              Mempelai Wanita
            </p>

            <div>
              <label
                htmlFor="bride-full-name"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Nama Lengkap *
              </label>
              <input
                id="bride-full-name"
                type="text"
                disabled={saving}
                value={brideFullName}
                onChange={(e) => setBrideFullName(e.target.value)}
                placeholder="Nama lengkap mempelai wanita"
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="bride-nickname"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Nama Panggilan
              </label>
              <input
                id="bride-nickname"
                type="text"
                disabled={saving}
                value={brideNickname}
                onChange={(e) => setBrideNickname(e.target.value)}
                placeholder="Nama panggilan singkat"
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bride-father"
                  className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                >
                  Nama Ayah
                </label>
                <input
                  id="bride-father"
                  type="text"
                  disabled={saving}
                  value={brideFatherName}
                  onChange={(e) => setBrideFatherName(e.target.value)}
                  placeholder="Nama ayah kandung"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="bride-mother"
                  className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                >
                  Nama Ibu
                </label>
                <input
                  id="bride-mother"
                  type="text"
                  disabled={saving}
                  value={brideMotherName}
                  onChange={(e) => setBrideMotherName(e.target.value)}
                  placeholder="Nama ibu kandung"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Mempelai Pria */}
          <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
            <p className="border-b border-[#e9e0d5] pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
              Mempelai Pria
            </p>

            <div>
              <label
                htmlFor="groom-full-name"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Nama Lengkap *
              </label>
              <input
                id="groom-full-name"
                type="text"
                disabled={saving}
                value={groomFullName}
                onChange={(e) => setGroomFullName(e.target.value)}
                placeholder="Nama lengkap mempelai pria"
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="groom-nickname"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
              >
                Nama Panggilan
              </label>
              <input
                id="groom-nickname"
                type="text"
                disabled={saving}
                value={groomNickname}
                onChange={(e) => setGroomNickname(e.target.value)}
                placeholder="Nama panggilan singkat"
                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="groom-father"
                  className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                >
                  Nama Ayah
                </label>
                <input
                  id="groom-father"
                  type="text"
                  disabled={saving}
                  value={groomFatherName}
                  onChange={(e) => setGroomFatherName(e.target.value)}
                  placeholder="Nama ayah kandung"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="groom-mother"
                  className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
                >
                  Nama Ibu
                </label>
                <input
                  id="groom-mother"
                  type="text"
                  disabled={saving}
                  value={groomMotherName}
                  onChange={(e) => setGroomMotherName(e.target.value)}
                  placeholder="Nama ibu kandung"
                  className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Cerita Pasangan */}
        <div className="border border-[#e9e0d5] bg-[#f8f6f1] p-5">
          <label
            htmlFor="couple-story"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Cerita Pasangan (Love Story)
          </label>
          <textarea
            id="couple-story"
            rows={5}
            disabled={saving}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Tuliskan ringkasan kisah cinta pasangan..."
            className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm leading-relaxed text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Data Pasangan"}
          </button>
        </div>
      </form>
    </section>
  );
}
