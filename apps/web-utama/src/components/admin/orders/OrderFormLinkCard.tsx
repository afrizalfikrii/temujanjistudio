import { useCallback, useEffect, useState } from "react";
import {
  createCustomerFormLink,
  listFormTokensByOrderId,
  revokeActiveFormTokens,
} from "../../../lib/formTokens";
import {
  canOrderCreateFormLink,
  deriveFormTokenStatus,
  type FormTokenStatus,
  type FormTokenSummary,
  type GeneratedFormLinkResult,
} from "../../../types/formToken";
import { formatOrderDate, type OrderRecord } from "../../../types/order";

interface OrderFormLinkCardProps {
  order: OrderRecord;
  onOrderUpdated: () => Promise<void>;
}

const TOKEN_STATUS_LABEL: Record<FormTokenStatus, string> = {
  active: "Aktif (Berlaku 7 Hari)",
  used: "Sudah Digunakan",
  revoked: "Telah Dicabut",
  expired: "Kedaluwarsa",
};

const TOKEN_STATUS_CLASS: Record<FormTokenStatus, string> = {
  active: "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]",
  used: "border-[#c8b28d] bg-[#f1ede5] text-[#40362f]",
  revoked: "border-[#9c4f44]/35 bg-[#f9ecea] text-[#6b2d24]",
  expired: "border-[#8e8175]/45 bg-[#efebe6] text-[#5c5249]",
};

async function copyTextSafely(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback ke execCommand
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function OrderFormLinkCard({
  order,
  onOrderUpdated,
}: OrderFormLinkCardProps) {
  const [tokens, setTokens] = useState<FormTokenSummary[]>([]);
  const [loadingTokens, setLoadingTokens] = useState(true);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [generatedLink, setGeneratedLink] =
    useState<GeneratedFormLinkResult | null>(null);
  const [copied, setCopied] = useState(false);

  const loadTokens = useCallback(async () => {
    setLoadingTokens(true);
    setTokenError(null);
    try {
      const rows = await listFormTokensByOrderId(order.id);
      setTokens(rows);
    } catch (err) {
      setTokenError(
        err instanceof Error
          ? err.message
          : "Gagal memuat status tautan formulir.",
      );
    } finally {
      setLoadingTokens(false);
    }
  }, [order.id]);

  useEffect(() => {
    void loadTokens();
  }, [loadTokens]);

  const eligibility = canOrderCreateFormLink(order);
  const latestToken = tokens[0] ?? null;
  const latestStatus = latestToken ? deriveFormTokenStatus(latestToken) : null;
  const hasActiveToken = tokens.some(
    (item) => deriveFormTokenStatus(item) === "active",
  );

  const handleGenerate = async () => {
    if (generating || !eligibility.allowed) return;
    setGenerating(true);
    setTokenError(null);
    setCopied(false);

    try {
      const result = await createCustomerFormLink(order);
      setGeneratedLink(result);
      await loadTokens();
      if (result.orderUpdated) {
        await onOrderUpdated();
      }
    } catch (err) {
      setTokenError(
        err instanceof Error
          ? err.message
          : "Gagal membuat tautan formulir pelanggan.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleRevoke = async () => {
    if (revoking || !hasActiveToken) return;
    setRevoking(true);
    setTokenError(null);

    try {
      await revokeActiveFormTokens(order.id);
      setGeneratedLink(null);
      await loadTokens();
    } catch (err) {
      setTokenError(
        err instanceof Error ? err.message : "Gagal mencabut tautan aktif.",
      );
    } finally {
      setRevoking(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedLink) return;
    const ok = await copyTextSafely(generatedLink.url);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <section className="border border-[#c8b28d]/70 bg-[#f1ede5]/75 p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e9e0d5] pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Tautan Formulir Pelanggan (7 Hari)
          </p>
          <h2 className="mt-1.5 text-3xl text-[#28231f]">
            Kirim Formulir Data
          </h2>
        </div>

        {latestStatus && (
          <span
            className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${TOKEN_STATUS_CLASS[latestStatus]}`}
          >
            {TOKEN_STATUS_LABEL[latestStatus]}
          </span>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#8e8175]">
        Tautan pribadi hanya menampilkan token mentah satu kali saat dibuat.
        Database hanya menyimpan hash kriptografis token untuk keamanan.
      </p>

      {tokenError && (
        <div
          role="alert"
          className="mt-4 border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
        >
          {tokenError}
        </div>
      )}

      {!eligibility.allowed && (
        <div className="mt-4 border border-[#c8b28d] bg-[#faf5ec] px-4 py-3 text-xs leading-relaxed text-[#7a5d2f]">
          {eligibility.reason}
        </div>
      )}

      {generatedLink && (
        <div className="mt-5 border border-[#5d7052]/40 bg-[#eef3eb] p-4 text-[#334629]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em]">
            Tautan Berhasil Dibuat (Salin Sekarang)
          </p>
          <p className="mt-2 break-all border border-[#5d7052]/30 bg-[#f8f6f1] px-3 py-2 font-mono text-xs text-[#28231f]">
            {generatedLink.url}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px]">
              Berlaku hingga:{" "}
              <strong>{formatOrderDate(generatedLink.expiresAt)}</strong>
            </p>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="cursor-pointer border border-[#334629] bg-[#334629] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f8f6f1] transition hover:opacity-90"
            >
              {copied ? "Tautan Tersalin ✓" : "Salin Tautan"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!eligibility.allowed || generating || revoking}
          onClick={() => void handleGenerate()}
          className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating
            ? "Membuat Tautan..."
            : hasActiveToken
              ? "Buat Ulang Tautan (Cabut yang Lama)"
              : "Buat Tautan Formulir"}
        </button>

        {hasActiveToken && (
          <button
            type="button"
            disabled={revoking || generating}
            onClick={() => void handleRevoke()}
            className="button button-outline cursor-pointer disabled:opacity-50"
          >
            {revoking ? "Mencabut..." : "Cabut Tautan Aktif"}
          </button>
        )}
      </div>

      {/* Riwayat Token (Tanpa hash token) */}
      <div className="mt-6 border-t border-[#e9e0d5] pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Riwayat Tautan ({tokens.length})
        </p>

        {loadingTokens ? (
          <p className="mt-2 text-xs text-[#8e8175]">Memuat riwayat...</p>
        ) : tokens.length === 0 ? (
          <p className="mt-2 text-xs text-[#8e8175]">
            Belum ada tautan formulir yang pernah dibuat untuk pesanan ini.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5 text-xs">
            {tokens.slice(0, 5).map((item) => {
              const status = deriveFormTokenStatus(item);
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#e9e0d5] bg-[#f8f6f1] px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-medium text-[#28231f]">
                      Dibuat: {formatOrderDate(item.created_at)}
                    </p>
                    <p className="text-[11px] text-[#8e8175]">
                      Kedaluwarsa: {formatOrderDate(item.expires_at)}
                      {item.used_at
                        ? ` · Dipakai: ${formatOrderDate(item.used_at)}`
                        : ""}
                      {item.revoked_at
                        ? ` · Dicabut: ${formatOrderDate(item.revoked_at)}`
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] ${TOKEN_STATUS_CLASS[status]}`}
                  >
                    {TOKEN_STATUS_LABEL[status]}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
