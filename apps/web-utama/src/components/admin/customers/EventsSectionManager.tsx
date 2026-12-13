import { useState, type FormEvent } from "react";
import { createEvent, deleteEvent, updateEvent } from "../../../lib/customers";
import {
  EVENT_TYPE_LABEL_MAP,
  EVENT_TYPE_OPTIONS,
  TIMEZONE_OPTIONS,
  formatEventDateLabel,
  formatTimeDisplay,
  formatTimeForInput,
  normalizeOptionalText,
  validateEventInput,
  type EventRecord,
  type EventType,
  type SaveEventInput,
} from "../../../types/customer";

interface EventsSectionManagerProps {
  orderId: string;
  events: EventRecord[];
  onReload: () => Promise<void>;
}

interface EventFormState {
  eventType: EventType;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  venueName: string;
  fullAddress: string;
  mapsUrl: string;
  additionalInfo: string;
}

const EMPTY_FORM: EventFormState = {
  eventType: "akad",
  eventName: "",
  eventDate: "",
  startTime: "",
  endTime: "",
  timezone: "Asia/Jakarta",
  venueName: "",
  fullAddress: "",
  mapsUrl: "",
  additionalInfo: "",
};

function formStateFromEvent(item: EventRecord): EventFormState {
  return {
    eventType: item.event_type,
    eventName: item.event_name ?? "",
    eventDate: item.event_date,
    startTime: formatTimeForInput(item.start_time),
    endTime: formatTimeForInput(item.end_time),
    timezone: item.timezone || "Asia/Jakarta",
    venueName: item.venue_name ?? "",
    fullAddress: item.full_address ?? "",
    mapsUrl: item.maps_url ?? "",
    additionalInfo: item.additional_info ?? "",
  };
}

export function EventsSectionManager({
  orderId,
  events,
  onReload,
}: EventsSectionManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [formState, setFormState] = useState<EventFormState>(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingEventId(null);
    setFormState(EMPTY_FORM);
    setFormOpen(true);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const openEditForm = (item: EventRecord) => {
    setEditingEventId(item.id);
    setFormState(formStateFromEvent(item));
    setFormOpen(true);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const payload: SaveEventInput = {
      event_type: formState.eventType,
      event_name: normalizeOptionalText(formState.eventName),
      event_date: formState.eventDate.trim(),
      start_time: normalizeOptionalText(formState.startTime),
      end_time: normalizeOptionalText(formState.endTime),
      timezone: formState.timezone.trim() || "Asia/Jakarta",
      venue_name: normalizeOptionalText(formState.venueName),
      full_address: normalizeOptionalText(formState.fullAddress),
      maps_url: normalizeOptionalText(formState.mapsUrl),
      additional_info: normalizeOptionalText(formState.additionalInfo),
    };

    const validationError = validateEventInput(payload);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSaving(true);
    try {
      if (editingEventId) {
        await updateEvent(editingEventId, orderId, payload);
        setSuccessMsg("Informasi acara berhasil diperbarui.");
      } else {
        await createEvent(orderId, payload);
        setSuccessMsg("Acara baru berhasil ditambahkan.");
      }
      setFormOpen(false);
      setEditingEventId(null);
      setFormState(EMPTY_FORM);
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan informasi acara.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (deletingId) return;
    setDeletingId(eventId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteEvent(eventId, orderId);
      setConfirmDeleteId(null);
      setSuccessMsg("Acara berhasil dihapus.");
      if (editingEventId === eventId) {
        setFormOpen(false);
        setEditingEventId(null);
      }
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menghapus acara.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e9e0d5] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Tabel events (Multi-Acara)
          </p>
          <h2 className="mt-1.5 text-3xl text-[#28231f]">Rangkaian Acara</h2>
          <p className="mt-1 text-xs text-[#8e8175]">
            Kelola jadwal Akad, Resepsi, Ngunduh Mantu, atau acara lainnya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (formOpen ? setFormOpen(false) : openCreateForm())}
          className="button button-dark shrink-0 cursor-pointer"
        >
          {formOpen ? "Tutup Form" : "+ Tambah Acara"}
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-5 border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mt-5 border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs leading-relaxed text-[#334629]"
        >
          {successMsg}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="mt-6 grid gap-4 border border-[#c8b28d]/70 bg-[#f8f6f1] p-5 sm:grid-cols-2 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#40362f] sm:col-span-2">
            {editingEventId ? "Edit Acara" : "Tambah Acara Baru"}
          </p>

          <div>
            <label
              htmlFor="event-type"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Jenis Acara *
            </label>
            <select
              id="event-type"
              disabled={saving}
              value={formState.eventType}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  eventType: e.target.value as EventType,
                }))
              }
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            >
              {EVENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="event-name"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Nama Tampilan Acara (Opsional)
            </label>
            <input
              id="event-name"
              type="text"
              disabled={saving}
              value={formState.eventName}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, eventName: e.target.value }))
              }
              placeholder="Contoh: Akad Nikah & Sungkeman"
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-date"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Tanggal Acara *
            </label>
            <input
              id="event-date"
              type="date"
              disabled={saving}
              value={formState.eventDate}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, eventDate: e.target.value }))
              }
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-timezone"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Zona Waktu *
            </label>
            <select
              id="event-timezone"
              disabled={saving}
              value={formState.timezone}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, timezone: e.target.value }))
              }
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="event-start-time"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Jam Mulai
            </label>
            <input
              id="event-start-time"
              type="time"
              disabled={saving}
              value={formState.startTime}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, startTime: e.target.value }))
              }
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-end-time"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Jam Selesai
            </label>
            <input
              id="event-end-time"
              type="time"
              disabled={saving}
              value={formState.endTime}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, endTime: e.target.value }))
              }
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-venue"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Nama Tempat / Gedung
            </label>
            <input
              id="event-venue"
              type="text"
              disabled={saving}
              value={formState.venueName}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, venueName: e.target.value }))
              }
              placeholder="Contoh: Pendopo Ndalem Suryowijayan"
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-maps"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Tautan Google Maps
            </label>
            <input
              id="event-maps"
              type="url"
              disabled={saving}
              value={formState.mapsUrl}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, mapsUrl: e.target.value }))
              }
              placeholder="https://maps.google.com/..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="event-address"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Alamat Lengkap
            </label>
            <textarea
              id="event-address"
              rows={2}
              disabled={saving}
              value={formState.fullAddress}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  fullAddress: e.target.value,
                }))
              }
              placeholder="Jalan, kecamatan, kota, provinsi..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="event-info"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
            >
              Informasi Tambahan
            </label>
            <textarea
              id="event-info"
              rows={2}
              disabled={saving}
              value={formState.additionalInfo}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  additionalInfo: e.target.value,
                }))
              }
              placeholder="Dress code, catatan parkir, atau keterangan khusus..."
              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2 sm:col-span-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setFormOpen(false);
                setEditingEventId(null);
              }}
              className="button button-outline cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="button button-dark cursor-pointer disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : editingEventId
                  ? "Simpan Perubahan Acara"
                  : "Simpan Acara"}
            </button>
          </div>
        </form>
      )}

      {/* Daftar Acara */}
      <div className="mt-6 space-y-4">
        {events.length === 0 ? (
          <div className="border border-[#e9e0d5] bg-[#f8f6f1] px-6 py-10 text-center">
            <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
              Belum Ada Acara Tercatat
            </p>
            <p className="mt-2 text-xs text-[#8e8175]">
              Tambahkan Akad, Resepsi, atau acara lainnya menggunakan tombol di
              atas.
            </p>
          </div>
        ) : (
          events.map((item) => (
            <article
              key={item.id}
              className="border border-[#e9e0d5] bg-[#f8f6f1] p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#e9e0d5] pb-4 sm:flex-row sm:items-start">
                <div>
                  <span className="inline-block border border-[#c8b28d] bg-[#f1ede5] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#40362f]">
                    {EVENT_TYPE_LABEL_MAP[item.event_type]}
                  </span>
                  <h3 className="mt-2 text-2xl text-[#28231f]">
                    {item.event_name?.trim() ||
                      EVENT_TYPE_LABEL_MAP[item.event_type]}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="cursor-pointer border border-[#40362f]/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1]"
                  >
                    Edit
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className="cursor-pointer border border-[#9c4f44] bg-[#9c4f44] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f8f6f1] disabled:opacity-60"
                      >
                        {deletingId === item.id ? "Menghapus..." : "Ya, Hapus"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer border border-[#40362f]/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="cursor-pointer border border-[#9c4f44]/35 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b2d24] transition hover:bg-[#f9ecea]"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Tanggal
                  </dt>
                  <dd className="mt-1 text-[#28231f]">
                    {formatEventDateLabel(item.event_date)}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Waktu
                  </dt>
                  <dd className="mt-1 text-[#28231f]">
                    {item.start_time
                      ? `${formatTimeDisplay(item.start_time)}${item.end_time ? ` — ${formatTimeDisplay(item.end_time)}` : " — Selesai"} (${item.timezone})`
                      : `— (${item.timezone})`}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Tempat
                  </dt>
                  <dd className="mt-1 text-[#28231f]">
                    {item.venue_name ?? "—"}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Alamat Lengkap
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#40362f]/90">
                    {item.full_address ?? "—"}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Google Maps
                  </dt>
                  <dd className="mt-1">
                    {item.maps_url ? (
                      <a
                        href={item.maps_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
                      >
                        Buka Peta ↗
                      </a>
                    ) : (
                      <span className="text-xs text-[#8e8175]">—</span>
                    )}
                  </dd>
                </div>
              </dl>

              {item.additional_info && (
                <p className="mt-4 border-t border-[#e9e0d5] pt-3 text-xs leading-relaxed text-[#8e8175]">
                  <strong className="uppercase tracking-[0.14em] text-[#40362f]">
                    Catatan:
                  </strong>{" "}
                  {item.additional_info}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
