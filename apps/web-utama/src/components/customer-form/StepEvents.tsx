import {
  EVENT_TYPE_LABEL_MAP,
  TIMEZONE_OPTIONS,
  type EventType,
} from "../../types/customer";
import type { EventDraft, FormDraftState } from "./types";

interface StepEventsProps {
  events: FormDraftState["events"];
  onToggleEvent: (type: EventType) => void;
  onUpdateEvent: (
    type: EventType,
    field: keyof EventDraft,
    value: string,
  ) => void;
}

export function StepEvents({
  events,
  onToggleEvent,
  onUpdateEvent,
}: StepEventsProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
          Langkah 3 · Jadwal &amp; Lokasi Acara
        </p>
        <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
          Rangkaian Acara Pernikahan
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
          Aktifkan minimal satu acara. Anda dapat menyesuaikan nama acara, jam,
          zona waktu, lokasi gedung/rumah, serta tautan Google Maps.
        </p>
      </div>

      <div className="space-y-4">
        {(Object.keys(events) as EventType[]).map((type) => {
          const ev = events[type];
          return (
            <div
              key={type}
              className={`border transition-colors ${
                ev.enabled
                  ? "border-[#c8b28d] bg-[#f8f6f1]"
                  : "border-[#e9e0d5] bg-[#f8f6f1]/55 opacity-85"
              }`}
            >
              <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 p-4 sm:px-5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#28231f]">
                    {EVENT_TYPE_LABEL_MAP[type]}
                  </p>
                  <p className="text-xs text-[#8e8175]">
                    {ev.enabled
                      ? "Aktif — tampil di undangan"
                      : "Nonaktif — centang untuk menambahkan acara ini"}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={ev.enabled}
                  onChange={() => onToggleEvent(type)}
                  className="h-5 w-5 shrink-0 accent-[#40362f]"
                />
              </label>

              {ev.enabled && (
                <div className="space-y-4 border-t border-[#e9e0d5] p-4 sm:p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`cf-ev-name-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Judul Acara <span className="font-normal">(Opsional)</span>
                      </label>
                      <input
                        id={`cf-ev-name-${type}`}
                        type="text"
                        value={ev.event_name}
                        onChange={(e) =>
                          onUpdateEvent(type, "event_name", e.target.value)
                        }
                        placeholder={EVENT_TYPE_LABEL_MAP[type]}
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`cf-ev-date-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Tanggal Acara <span className="text-[#8c4338]">* Wajib</span>
                      </label>
                      <input
                        id={`cf-ev-date-${type}`}
                        type="date"
                        required={ev.enabled}
                        value={ev.event_date}
                        onChange={(e) =>
                          onUpdateEvent(type, "event_date", e.target.value)
                        }
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`cf-ev-start-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Jam Mulai <span className="font-normal">(Opsional)</span>
                      </label>
                      <input
                        id={`cf-ev-start-${type}`}
                        type="time"
                        value={ev.start_time}
                        onChange={(e) =>
                          onUpdateEvent(type, "start_time", e.target.value)
                        }
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`cf-ev-end-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Jam Selesai <span className="font-normal">(Opsional)</span>
                      </label>
                      <input
                        id={`cf-ev-end-${type}`}
                        type="time"
                        value={ev.end_time}
                        onChange={(e) =>
                          onUpdateEvent(type, "end_time", e.target.value)
                        }
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                      <p className="mt-1 text-xs text-[#8e8175]">
                        Kosongkan jika &ldquo;Selesai&rdquo;.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor={`cf-ev-tz-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Zona Waktu
                      </label>
                      <select
                        id={`cf-ev-tz-${type}`}
                        value={ev.timezone}
                        onChange={(e) =>
                          onUpdateEvent(type, "timezone", e.target.value)
                        }
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      >
                        {TIMEZONE_OPTIONS.map((tz) => (
                          <option key={tz.value} value={tz.value}>
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`cf-ev-venue-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Nama Tempat / Gedung
                      </label>
                      <input
                        id={`cf-ev-venue-${type}`}
                        type="text"
                        value={ev.venue_name}
                        onChange={(e) =>
                          onUpdateEvent(type, "venue_name", e.target.value)
                        }
                        placeholder="Contoh: Pendopo Agung / Masjid Raya"
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`cf-ev-maps-${type}`}
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                      >
                        Link Google Maps <span className="font-normal">(Opsional)</span>
                      </label>
                      <input
                        id={`cf-ev-maps-${type}`}
                        type="url"
                        value={ev.maps_url}
                        onChange={(e) =>
                          onUpdateEvent(type, "maps_url", e.target.value)
                        }
                        placeholder="https://maps.app.goo.gl/..."
                        className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`cf-ev-addr-${type}`}
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                    >
                      Alamat Lengkap
                    </label>
                    <textarea
                      id={`cf-ev-addr-${type}`}
                      rows={2}
                      value={ev.full_address}
                      onChange={(e) =>
                        onUpdateEvent(type, "full_address", e.target.value)
                      }
                      placeholder="Contoh: Jl. Sudirman No. 12, Surakarta, Jawa Tengah"
                      className="mt-1.5 w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`cf-ev-info-${type}`}
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
                    >
                      Catatan Tambahan <span className="font-normal">(Opsional)</span>
                    </label>
                    <input
                      id={`cf-ev-info-${type}`}
                      type="text"
                      value={ev.additional_info}
                      onChange={(e) =>
                        onUpdateEvent(type, "additional_info", e.target.value)
                      }
                      placeholder="Contoh: Dress code pastel / parkir di pintu selatan"
                      className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
