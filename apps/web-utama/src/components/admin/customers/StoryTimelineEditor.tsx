import { useState } from "react";

export interface StoryDraftItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

interface StoryTimelineEditorProps {
  items: StoryDraftItem[];
  disabled?: boolean;
  onChange: (next: StoryDraftItem[]) => void;
}

export function createStoryDraftId(): string {
  return `story-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const SAMPLE_MILESTONES: Array<Omit<StoryDraftItem, "id">> = [
  {
    year: "2022",
    title: "Pertemuan Pertama",
    description: "Pertama kali bertemu dan saling mengenal dengan hangat.",
  },
  {
    year: "2024",
    title: "Lamaran",
    description: "Mengikat janji bersama kedua keluarga besar.",
  },
  {
    year: "2026",
    title: "Menuju Pelaminan",
    description: "Memulai babak baru kehidupan bersama dalam doa dan cinta.",
  },
];

export function StoryTimelineEditor({
  items,
  disabled = false,
  onChange,
}: StoryTimelineEditorProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const handleAdd = () => {
    if (disabled || items.length >= 10) return;
    onChange([
      ...items,
      {
        id: createStoryDraftId(),
        year: String(new Date().getFullYear()),
        title: "",
        description: "",
      },
    ]);
  };

  const handleSeedSamples = () => {
    if (disabled) return;
    onChange(
      SAMPLE_MILESTONES.map((item) => ({
        ...item,
        id: createStoryDraftId(),
      })),
    );
  };

  const handleRemove = (index: number) => {
    if (disabled) return;
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleMove = (from: number, to: number) => {
    if (disabled || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const handleFieldChange = (
    index: number,
    field: "year" | "title" | "description",
    value: string,
  ) => {
    onChange(
      items.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  return (
    <div className="border-t border-[#e9e0d5] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
            Kisah Cinta Tahun ke Tahun (Drag &amp; Drop Urutan)
          </p>
          <p className="mt-0.5 text-xs text-[#8e8175]">
            Seret kartu untuk mengurutkan momen. Jika dikosongkan, undangan memakai cerita tunggal dari tab Mempelai.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {items.length === 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={handleSeedSamples}
              className="button button-outline cursor-pointer px-3 py-1.5 text-[10px] disabled:opacity-50"
            >
              Isi Contoh 3 Momen
            </button>
          )}
          <button
            type="button"
            disabled={disabled || items.length >= 10}
            onClick={handleAdd}
            className="button button-outline cursor-pointer px-3 py-1.5 text-[10px] disabled:opacity-50"
          >
            + Tambah Momen
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-3 border border-dashed border-[#c8b28d]/70 bg-white/50 px-4 py-5 text-center text-xs text-[#8e8175]">
          Belum ada momen tahunan. Klik <strong>+ Tambah Momen</strong> atau{" "}
          <strong>Isi Contoh 3 Momen</strong> untuk membuat timeline kisah cinta.
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {items.map((item, index) => {
            const isDragged = dragIndex === index;
            const isOver = overIndex === index && dragIndex !== index;
            return (
              <div
                key={item.id}
                draggable={!disabled}
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (overIndex !== index) setOverIndex(index);
                }}
                onDragLeave={() => {
                  if (overIndex === index) setOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null) {
                    handleMove(dragIndex, index);
                  }
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`border bg-white/80 p-3.5 transition ${
                  isOver
                    ? "border-[#40362f] ring-1 ring-[#c8b28d]"
                    : "border-[#e9e0d5]"
                } ${isDragged ? "opacity-60" : ""}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9e0d5] pb-2.5">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                    <span
                      title="Seret untuk memindahkan urutan"
                      className="cursor-grab select-none border border-[#e9e0d5] bg-[#f8f6f1] px-2 py-0.5 text-[#40362f]"
                    >
                      ⋮⋮ Geser
                    </span>
                    <span>Momen #{index + 1}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={disabled || index === 0}
                      onClick={() => handleMove(index, index - 1)}
                      className="border border-[#e9e0d5] px-2 py-1 text-[10px] text-[#40362f] hover:border-[#c8b28d] disabled:opacity-40"
                    >
                      ↑ Naik
                    </button>
                    <button
                      type="button"
                      disabled={disabled || index === items.length - 1}
                      onClick={() => handleMove(index, index + 1)}
                      className="border border-[#e9e0d5] px-2 py-1 text-[10px] text-[#40362f] hover:border-[#c8b28d] disabled:opacity-40"
                    >
                      ↓ Turun
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemove(index)}
                      className="border border-[#9c4f44]/35 px-2 py-1 text-[10px] text-[#6b2d24] hover:bg-[#f9ecea] disabled:opacity-40"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                      Tahun
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={item.year}
                      onChange={(e) =>
                        handleFieldChange(index, "year", e.target.value)
                      }
                      placeholder="2022"
                      className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2 text-xs text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                      Judul Momen
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={item.title}
                      onChange={(e) =>
                        handleFieldChange(index, "title", e.target.value)
                      }
                      placeholder="Contoh: Pertemuan Pertama"
                      className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2 text-xs text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-2.5">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                    Cerita Singkat
                  </label>
                  <textarea
                    rows={2}
                    disabled={disabled}
                    value={item.description}
                    onChange={(e) =>
                      handleFieldChange(index, "description", e.target.value)
                    }
                    placeholder="Ceritakan momen berkesan pada tahun ini..."
                    className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2 text-xs text-[#28231f] focus:border-[#40362f] focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
