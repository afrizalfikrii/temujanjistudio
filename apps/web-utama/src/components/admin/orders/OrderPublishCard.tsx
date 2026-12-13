import { useEffect, useState, type FormEvent } from "react";
import { getCoupleByOrderId } from "../../../lib/customers";
import { publishOrder, updateInvitationSlug } from "../../../lib/orders";
import {
  buildInvitationSlugSuggestion,
  validateInvitationSlug,
  type OrderRecord,
} from "../../../types/order";

interface OrderPublishCardProps {
  order: OrderRecord;
  onOrderUpdated: () => Promise<void>;
}

export function OrderPublishCard({ order, onOrderUpdated }: OrderPublishCardProps) {
  const [slugInput, setSlugInput] = useState(order.invitation_slug ?? "");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [coupleReady, setCoupleReady] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setSlugInput(order.invitation_slug ?? "");
  }, [order.invitation_slug]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const couple = await getCoupleByOrderId(order.id);
        if (cancelled) return;
        if (!couple) {
          setCoupleReady(false);
          setSuggestion(null);
          return;
        }
        setCoupleReady(true);
        const bride = couple.bride_nickname || couple.bride_full_name;
        const groom = couple.groom_nickname || couple.groom_full_name;
        const built = buildInvitationSlugSuggestion(bride, groom);
        setSuggestion(built || null);
      } catch {
        if (!cancelled) {
          setCoupleReady(null);
          setSuggestion(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [order.id]);

  const isCancelled = order.order_status === "cancelled";
  const isPublished = order.order_status === "published";
  const savedSlug = order.invitation_slug;
  const trimmedInput = slugInput.trim();
  const slugDirty = trimmedInput !== (savedSlug ?? "");
  const publicPath = savedSlug ? `/${order.template_slug}/${savedSlug}` : null;
  const invitationsBaseUrl = (
    import.meta.env.VITE_INVITATIONS_URL?.trim() ||
    (import.meta.env.DEV ? "http://localhost:5174" : "")
  ).replace(/\/+$/, "");
  const basePublicUrl = publicPath
    ? invitationsBaseUrl
      ? `${invitationsBaseUrl}${publicPath}`
      : publicPath
    : null;
  const trimmedGuest = guestNameInput.trim();
  const publicUrl = basePublicUrl
    ? trimmedGuest
      ? `${basePublicUrl}?to=${encodeURIComponent(trimmedGuest)}`
      : basePublicUrl
    : null;

  const handleCopyPublicLink = async () => {
    if (!publicUrl) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(publicUrl);
      } else {
        const input = document.createElement("input");
        input.value = publicUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setError("Gagal menyalin tautan undangan. Silakan salin manual dari kotak di atas.");
    }
  };

  const handleSaveSlug = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setSuccess(null);

    const check = validateInvitationSlug(trimmedInput);
    if (!check.valid) {
      setError(check.message ?? "Slug tidak valid.");
      return;
    }

    setBusy(true);
    try {
      await updateInvitationSlug(order.id, trimmedInput);
      setSuccess("Slug undangan berhasil disimpan.");
      await onOrderUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan slug.");
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    if (busy) return;
    setError(null);
    setSuccess(null);

    const confirmed = window.confirm(
      `Terbitkan undangan ini? Setelah terbit, halaman publik ${publicPath ?? ""} dapat dilihat siapa pun yang memiliki tautannya, dan pelanggan tidak bisa lagi mengirim formulir.`,
    );
    if (!confirmed) return;

    setBusy(true);
    try {
      await publishOrder(order.id);
      setSuccess("Undangan berhasil diterbitkan.");
      await onOrderUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menerbitkan undangan.");
    } finally {
      setBusy(false);
    }
  };

  const canPublish =
    !isCancelled && !isPublished && !!savedSlug && !slugDirty && coupleReady === true;

  let publishHint: string | null = null;
  if (isCancelled) {
    publishHint = "Pesanan dibatalkan tidak dapat diterbitkan.";
  } else if (isPublished) {
    publishHint = "Undangan sudah berstatus terbit.";
  } else if (!savedSlug) {
    publishHint = "Simpan slug undangan terlebih dahulu.";
  } else if (slugDirty) {
    publishHint = "Ada perubahan slug yang belum disimpan.";
  } else if (coupleReady === false) {
    publishHint = "Data pasangan belum tersedia. Lengkapi dulu melalui Customer Form atau halaman pelanggan.";
  }

  return (
    <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-6 sm:p-7">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
        Penerbitan Undangan
      </p>

      <form onSubmit={(e) => void handleSaveSlug(e)} className="mt-5 space-y-3">
        <label
          htmlFor="invitation-slug"
          className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]"
        >
          Slug Undangan Publik
        </label>
        <input
          id="invitation-slug"
          type="text"
          value={slugInput}
          onChange={(e) => setSlugInput(e.target.value.toLowerCase())}
          maxLength={60}
          disabled={busy || isPublished}
          placeholder="contoh: rina-dimas"
          className="w-full border border-[#40362f]/20 bg-white px-3.5 py-2.5 font-mono text-sm text-[#28231f] disabled:opacity-60"
        />

        {suggestion && !isPublished && suggestion !== trimmedInput && (
          <button
            type="button"
            onClick={() => setSlugInput(suggestion)}
            disabled={busy}
            className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8e8175] underline underline-offset-4 hover:text-[#40362f]"
          >
            Gunakan saran dari nama pasangan: {suggestion}
          </button>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || isPublished || !slugDirty || trimmedInput.length === 0}
            className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            Simpan Slug
          </button>
          {isPublished && (
            <span className="text-xs text-[#8e8175]">
              Slug dikunci setelah undangan terbit.
            </span>
          )}
        </div>
      </form>

      {publicUrl && (
        <div className="mt-4 border border-[#e9e0d5] bg-white/80 p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
            Link Undangan Lengkap {isPublished ? "(Siap Dibagikan)" : "(Aktif Setelah Diterbitkan)"}
          </p>
          <p className="mt-1.5 break-all font-mono text-xs text-[#28231f]">
            {publicUrl}
          </p>
          <div className="mt-3">
            <label
              htmlFor="guest-name-query"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
            >
              Nama Tamu Opsional (?to=...)
            </label>
            <input
              id="guest-name-query"
              type="text"
              value={guestNameInput}
              onChange={(e) => setGuestNameInput(e.target.value)}
              placeholder="Contoh: Bapak Budi & Ibu (kosongkan jika link umum)"
              className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-1.5 text-xs text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyPublicLink()}
              className="button button-outline cursor-pointer px-4 py-2 text-[10px]"
            >
              {copiedLink ? "Link Tersalin ✓" : "Salin Link Undangan"}
            </button>
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="button button-outline px-4 py-2 text-[10px]"
            >
              Buka Undangan
            </a>
          </div>
        </div>
      )}

      <div className="mt-5 border-t border-[#e9e0d5] pt-5">
        <button
          type="button"
          onClick={() => void handlePublish()}
          disabled={busy || !canPublish}
          className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          Terbitkan Undangan
        </button>
        {publishHint && <p className="mt-2 text-xs text-[#8e8175]">{publishHint}</p>}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-[#6b2d24]">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-4 text-sm text-[#334629]">
          {success}
        </p>
      )}
    </section>
  );
}
