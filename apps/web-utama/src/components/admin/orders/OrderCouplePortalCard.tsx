import { useCallback, useEffect, useState } from "react";
import {
  createCouplePortalLink,
  listCouplePortalTokensByOrderId,
  revokeActiveCouplePortalTokens,
} from "../../../lib/couplePortal";
import {
  deriveCouplePortalTokenStatus,
  type CouplePortalTokenStatus,
  type CouplePortalTokenSummary,
  type GeneratedCouplePortalLink,
} from "../../../types/couplePortal";
import { formatOrderDate, type OrderRecord } from "../../../types/order";

interface OrderCouplePortalCardProps {
  order: OrderRecord;
}

const STATUS_LABEL: Record<CouplePortalTokenStatus, string> = {
  active: "Aktif (Berlaku 90 Hari)",
  revoked: "Telah Dicabut",
  expired: "Kedaluwarsa",
};

const STATUS_CLASS: Record<CouplePortalTokenStatus, string> = {
  active: "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]",
  revoked: "border-[#9c4f44]/35 bg-[#f9ecea] text-[#6b2d24]",
  expired: "border-[#8e8175]/45 bg-[#efebe6] text-[#5c5249]",
};

export function OrderCouplePortalCard({ order }: OrderCouplePortalCardProps) {
  const [tokens, setTokens] = useState<CouplePortalTokenSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [generated, setGenerated] = useState<GeneratedCouplePortalLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTokens = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listCouplePortalTokensByOrderId(order.id);
      setTokens(rows);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat tautan portal mempelai.",
      );
    } finally {
      setLoading(false);
    }
  }, [order.id]);

  useEffect(() => {
    void loadTokens();
  }, [loadTokens]);

  const activeToken = tokens.find(
    (item) => deriveCouplePortalTokenStatus(item) === "active",
  );
  const isCancelled = order.order_status === "cancelled";

  const handleGenerate = async () => {
    if (busy || isCancelled) return;
    if (
      activeToken &&
      !window.confirm(
        "Tautan portal mempelai yang aktif sebelumnya akan dicabut dan diganti dengan yang baru. Lanjutkan?",
      )
    ) {
      return;
    }

    setError(null);
    setCopied(false);
    setBusy(true);
    try {
      const link = await createCouplePortalLink(order.id);
      setGenerated(link);
      await loadTokens();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal membuat tautan portal mempelai.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (busy || !activeToken) return;
    if (!window.confirm("Cabut tautan portal mempelai yang sedang aktif?")) {
      return;
    }

    setError(null);
    setBusy(true);
    try {
      await revokeActiveCouplePortalTokens(order.id);
      setGenerated(null);
      await loadTokens();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mencabut tautan portal mempelai.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-6 sm:p-7">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
        Portal Khusus Mempelai
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#5c5249]">
        Link pribadi (/kelola/...) untuk mempelai memantau daftar RSVP dan
        menyetujui ucapan tamu milik pesanan ini saja.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || isCancelled}
          onClick={() => void handleGenerate()}
          className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy
            ? "Memproses..."
            : activeToken
              ? "Buat Tautan Baru"
              : "Buat Tautan Portal Mempelai"}
        </button>

        {activeToken && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRevoke()}
            className="button button-outline cursor-pointer disabled:opacity-50"
          >
            Cabut Tautan Aktif
          </button>
        )}
      </div>

      {isCancelled && (
        <p className="mt-2 text-xs text-[#8e8175]">
          Pesanan dibatalkan tidak dapat dibuatkan tautan portal.
        </p>
      )}

      {generated && (
        <div className="mt-4 border border-[#c8b28d] bg-white p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
            Salin Sekarang (Hanya Ditampilkan Sekali)
          </p>
          <p className="mt-2 break-all font-mono text-xs text-[#28231f]">
            {generated.url}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="button button-dark cursor-pointer"
            >
              {copied ? "Tersalin ✓" : "Salin Tautan"}
            </button>
            <span className="text-[11px] text-[#8e8175]">
              Berlaku hingga {formatOrderDate(generated.expiresAt)}
            </span>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs text-[#6b2d24]">
          {error}
        </p>
      )}

      <div className="mt-5 border-t border-[#e9e0d5] pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
          Riwayat Tautan Portal ({tokens.length})
        </p>
        {loading ? (
          <p className="mt-2 text-xs text-[#8e8175]">Memuat riwayat...</p>
        ) : tokens.length === 0 ? (
          <p className="mt-2 text-xs text-[#8e8175]">Belum ada tautan portal.</p>
        ) : (
          <ul className="mt-2.5 space-y-2">
            {tokens.slice(0, 5).map((item) => {
              const status = deriveCouplePortalTokenStatus(item);
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#e9e0d5] bg-[#f1ede5]/50 px-3 py-2 text-xs"
                >
                  <span
                    className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${STATUS_CLASS[status]}`}
                  >
                    {STATUS_LABEL[status]}
                  </span>
                  <span className="text-[11px] text-[#5c5249]">
                    Dibuat {formatOrderDate(item.created_at)}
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
