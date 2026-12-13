import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  deleteCouplePortalWish,
  fetchCouplePortalSession,
  setCouplePortalWishApproval,
} from "../lib/couplePortal";
import type {
  CouplePortalSessionData,
  CouplePortalWishItem,
} from "../types/couplePortal";
import type { RsvpAttendance } from "../types/customer";
import { formatOrderDate, TEMPLATE_LABEL_MAP } from "../types/order";

const ATTENDANCE_LABEL: Record<RsvpAttendance, string> = {
  attending: "Hadir",
  not_attending: "Tidak Hadir",
  undecided: "Ragu-ragu",
};

const ATTENDANCE_CLASS: Record<RsvpAttendance, string> = {
  attending: "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]",
  not_attending: "border-[#9c4f44]/35 bg-[#f9ecea] text-[#6b2d24]",
  undecided: "border-[#c8b28d] bg-[#f1ede5] text-[#40362f]",
};

export function CouplePortalPage() {
  const { token } = useParams<{ token: string }>();

  const [session, setSession] = useState<CouplePortalSessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const loadPortal = useCallback(async () => {
    if (!token) {
      setLoadError("Tautan portal tidak valid.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchCouplePortalSession(token);
      setSession(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Gagal memuat portal mempelai.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadPortal();
  }, [loadPortal]);

  const handleToggleApproval = async (wish: CouplePortalWishItem) => {
    if (!token || busyId) return;
    setActionError(null);
    setActionNotice(null);
    setBusyId(wish.id);
    try {
      const updated = await setCouplePortalWishApproval(
        token,
        wish.id,
        !wish.is_approved,
      );
      setSession((prev) =>
        prev
          ? {
              ...prev,
              wishes: prev.wishes.map((w) => (w.id === updated.id ? updated : w)),
            }
          : prev,
      );
      setActionNotice(
        updated.is_approved
          ? `Ucapan dari ${updated.guest_name} disetujui dan tampil di undangan.`
          : `Ucapan dari ${updated.guest_name} disembunyikan.`,
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memperbarui ucapan.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteWish = async (wish: CouplePortalWishItem) => {
    if (!token || busyId) return;
    if (!window.confirm(`Hapus ucapan dari ${wish.guest_name}?`)) return;
    setActionError(null);
    setActionNotice(null);
    setBusyId(wish.id);
    try {
      await deleteCouplePortalWish(token, wish.id);
      setSession((prev) =>
        prev
          ? { ...prev, wishes: prev.wishes.filter((w) => w.id !== wish.id) }
          : prev,
      );
      setActionNotice(`Ucapan dari ${wish.guest_name} dihapus.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal menghapus ucapan.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const coupleTitle = session?.couple
    ? `${session.couple.bride_nickname || session.couple.bride_full_name} & ${session.couple.groom_nickname || session.couple.groom_full_name}`
    : "Mempelai";

  const attendingRows =
    session?.rsvps.filter((item) => item.attendance === "attending") ?? [];
  const totalGuestsAttending = attendingRows.reduce(
    (sum, item) => sum + item.guest_count,
    0,
  );

  return (
    <div className="min-h-screen bg-[#f8f6f1] px-5 py-10 text-[#28231f] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="border-b border-[#e9e0d5] pb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
            temu janji. · Portal Mempelai
          </p>
          <h1 className="mt-2 font-['Italiana',serif] text-4xl tracking-tight text-[#28231f]">
            {loading ? "Memuat Portal..." : coupleTitle}
          </h1>
          {session && (
            <p className="mt-2 text-xs text-[#5c5249]">
              Tema {TEMPLATE_LABEL_MAP[session.order.template_slug]} · Pesanan{" "}
              <span className="font-mono">{session.order.order_code ?? "—"}</span>
              {session.order.invitation_slug
                ? ` · /${session.order.template_slug}/${session.order.invitation_slug}`
                : ""}
            </p>
          )}
        </header>

        {loading ? (
          <div className="mt-8 border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
            <p className="text-sm text-[#5c5249]">Memverifikasi tautan dan memuat data tamu...</p>
          </div>
        ) : loadError || !session ? (
          <div
            role="alert"
            className="mt-8 border border-[#9c4f44]/35 bg-[#f9ecea] px-6 py-10 text-center text-[#6b2d24]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Akses Portal Tidak Tersedia
            </p>
            <p className="mt-2 text-sm">{loadError ?? "Tautan tidak dapat digunakan."}</p>
          </div>
        ) : (
          <main className="mt-8 space-y-8">
            {actionError && (
              <div
                role="alert"
                className="border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs text-[#6b2d24]"
              >
                {actionError}
              </div>
            )}
            {actionNotice && (
              <div
                role="status"
                className="border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs text-[#334629]"
              >
                {actionNotice}
              </div>
            )}

            {/* Ringkasan */}
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="border border-[#e9e0d5] bg-white p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                  Total RSVP Masuk
                </p>
                <p className="mt-2 font-['Italiana',serif] text-3xl text-[#28231f]">
                  {session.rsvps.length}
                </p>
              </div>
              <div className="border border-[#e9e0d5] bg-white p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                  Estimasi Tamu Hadir
                </p>
                <p className="mt-2 font-['Italiana',serif] text-3xl text-[#28231f]">
                  {totalGuestsAttending} orang
                </p>
              </div>
              <div className="border border-[#e9e0d5] bg-white p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                  Ucapan Disetujui
                </p>
                <p className="mt-2 font-['Italiana',serif] text-3xl text-[#28231f]">
                  {session.wishes.filter((w) => w.is_approved).length} /{" "}
                  {session.wishes.length}
                </p>
              </div>
            </section>

            {/* Daftar RSVP */}
            <section className="border border-[#e9e0d5] bg-white p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                Konfirmasi Kehadiran
              </p>
              <h2 className="mt-1 text-2xl text-[#28231f]">
                Daftar Tamu RSVP ({session.rsvps.length})
              </h2>

              {session.rsvps.length === 0 ? (
                <p className="mt-4 text-sm text-[#8e8175]">
                  Belum ada tamu yang mengisi konfirmasi kehadiran.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#e9e0d5]">
                  {session.rsvps.map((rsvp) => (
                    <div
                      key={rsvp.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3.5"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-medium text-[#28231f]">
                          {rsvp.guest_name}
                        </span>
                        <span
                          className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${ATTENDANCE_CLASS[rsvp.attendance]}`}
                        >
                          {ATTENDANCE_LABEL[rsvp.attendance]}
                        </span>
                        <span className="text-xs text-[#5c5249]">
                          · {rsvp.guest_count} tamu
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8e8175]">
                        {formatOrderDate(rsvp.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Moderasi Ucapan */}
            <section className="border border-[#e9e0d5] bg-white p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                Moderasi Ucapan
              </p>
              <h2 className="mt-1 text-2xl text-[#28231f]">
                Ucapan &amp; Doa Tamu ({session.wishes.length})
              </h2>
              <p className="mt-1 text-xs text-[#8e8175]">
                Klik Setujui agar ucapan tampil di undangan, atau Sembunyikan / Hapus jika tidak sesuai.
              </p>

              {session.wishes.length === 0 ? (
                <p className="mt-4 text-sm text-[#8e8175]">
                  Belum ada ucapan yang masuk.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#e9e0d5]">
                  {session.wishes.map((wish) => (
                    <div
                      key={wish.id}
                      className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-start"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-medium text-[#28231f]">
                            {wish.guest_name}
                          </span>
                          <span
                            className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                              wish.is_approved
                                ? "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]"
                                : "border-[#c8b28d] bg-[#f1ede5] text-[#40362f]"
                            }`}
                          >
                            {wish.is_approved ? "Tampil di Undangan" : "Menunggu"}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#40362f]">
                          {wish.message}
                        </p>
                        <p className="text-[11px] text-[#8e8175]">
                          {formatOrderDate(wish.created_at)}
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          disabled={busyId === wish.id}
                          onClick={() => void handleToggleApproval(wish)}
                          className="cursor-pointer border border-[#40362f] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:opacity-50"
                        >
                          {wish.is_approved ? "Sembunyikan" : "Setujui"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === wish.id}
                          onClick={() => void handleDeleteWish(wish)}
                          className="cursor-pointer border border-[#9c4f44]/35 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b2d24] transition hover:bg-[#f9ecea] disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
