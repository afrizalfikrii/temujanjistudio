import { useState } from "react";
import { deleteRsvp, deleteWish, setWishApproval } from "../../../lib/customers";
import type { RsvpAttendance, RsvpRecord, WishRecord } from "../../../types/customer";
import { formatOrderDate } from "../../../types/order";

interface RsvpWishesSectionManagerProps {
  rsvps: RsvpRecord[];
  wishes: WishRecord[];
  onReload: () => Promise<void>;
}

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

export function RsvpWishesSectionManager({
  rsvps,
  wishes,
  onReload,
}: RsvpWishesSectionManagerProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const attendingRows = rsvps.filter((item) => item.attendance === "attending");
  const totalGuestsAttending = attendingRows.reduce(
    (sum, item) => sum + item.guest_count,
    0,
  );

  const handleToggleApproval = async (wish: WishRecord) => {
    if (busyId) return;
    setError(null);
    setNotice(null);
    setBusyId(wish.id);
    try {
      const next = !wish.is_approved;
      await setWishApproval(wish.id, next);
      await onReload();
      setNotice(
        next
          ? `Ucapan dari ${wish.guest_name} disetujui dan tampil di undangan.`
          : `Ucapan dari ${wish.guest_name} disembunyikan dari undangan.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status ucapan.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteWish = async (wish: WishRecord) => {
    if (busyId) return;
    if (!window.confirm(`Hapus ucapan dari ${wish.guest_name}?`)) return;
    setError(null);
    setNotice(null);
    setBusyId(wish.id);
    try {
      await deleteWish(wish.id);
      await onReload();
      setNotice(`Ucapan dari ${wish.guest_name} dihapus.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus ucapan.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRsvp = async (rsvp: RsvpRecord) => {
    if (busyId) return;
    if (!window.confirm(`Hapus data RSVP dari ${rsvp.guest_name}?`)) return;
    setError(null);
    setNotice(null);
    setBusyId(rsvp.id);
    try {
      await deleteRsvp(rsvp.id);
      await onReload();
      setNotice(`Data RSVP dari ${rsvp.guest_name} dihapus.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus RSVP.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs text-[#6b2d24]"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs text-[#334629]"
        >
          {notice}
        </div>
      )}

      {/* Bagian RSVP */}
      <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-[#e9e0d5] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
              Konfirmasi Kehadiran
            </p>
            <h2 className="mt-1 text-2xl text-[#28231f]">Daftar RSVP ({rsvps.length})</h2>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#40362f]">
            <span className="border border-[#e9e0d5] bg-[#f1ede5]/70 px-3 py-1.5">
              Hadir: <strong>{attendingRows.length}</strong> ({totalGuestsAttending} tamu)
            </span>
            <span className="border border-[#e9e0d5] bg-[#f1ede5]/70 px-3 py-1.5">
              Tidak Hadir:{" "}
              <strong>
                {rsvps.filter((item) => item.attendance === "not_attending").length}
              </strong>
            </span>
          </div>
        </div>

        {rsvps.length === 0 ? (
          <p className="mt-5 text-sm text-[#8e8175]">
            Belum ada konfirmasi kehadiran dari tamu.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#e9e0d5]">
            {rsvps.map((rsvp) => (
              <div
                key={rsvp.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-sm font-medium text-[#28231f]">{rsvp.guest_name}</p>
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${ATTENDANCE_CLASS[rsvp.attendance]}`}
                    >
                      {ATTENDANCE_LABEL[rsvp.attendance]}
                    </span>
                    <span className="text-xs text-[#5c5249]">
                      · {rsvp.guest_count} tamu
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#8e8175]">
                    Dikirim {formatOrderDate(rsvp.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyId === rsvp.id}
                  onClick={() => void handleDeleteRsvp(rsvp)}
                  className="w-fit cursor-pointer border border-[#9c4f44]/35 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b2d24] transition hover:bg-[#f9ecea] disabled:opacity-50"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bagian Moderasi Ucapan */}
      <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-6 sm:p-7">
        <div className="border-b border-[#e9e0d5] pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Moderasi Tamu
          </p>
          <h2 className="mt-1 text-2xl text-[#28231f]">
            Ucapan &amp; Doa ({wishes.length})
          </h2>
          <p className="mt-1.5 text-xs text-[#8e8175]">
            Hanya ucapan berstatus Disetujui yang tampil di halaman undangan publik.
          </p>
        </div>

        {wishes.length === 0 ? (
          <p className="mt-5 text-sm text-[#8e8175]">Belum ada ucapan dari tamu.</p>
        ) : (
          <div className="mt-4 divide-y divide-[#e9e0d5]">
            {wishes.map((wish) => (
              <div
                key={wish.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-sm font-medium text-[#28231f]">{wish.guest_name}</p>
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        wish.is_approved
                          ? "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]"
                          : "border-[#c8b28d] bg-[#f1ede5] text-[#40362f]"
                      }`}
                    >
                      {wish.is_approved ? "Disetujui" : "Menunggu"}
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
    </div>
  );
}
