import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  deleteGalleryPhoto,
  setGalleryCover,
  updateGalleryMetadata,
  updateGalleryPhotoRole,
  uploadGalleryPhoto,
} from "../../../lib/customers";
import {
  PHOTO_ROLE_LABEL_MAP,
  PHOTO_ROLE_OPTIONS,
  normalizeOptionalText,
  validateGalleryFile,
  type GalleryItemWithUrl,
  type PhotoRole,
} from "../../../types/customer";

interface GallerySectionManagerProps {
  orderId: string;
  photos: GalleryItemWithUrl[];
  onReload: () => Promise<void>;
}

export function GallerySectionManager({
  orderId,
  photos,
  onReload,
}: GallerySectionManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [altText, setAltText] = useState("");
  const [displayOrder, setDisplayOrder] = useState(() => String(photos.length));
  const [isCover, setIsCover] = useState(photos.length === 0);
  const [photoRole, setPhotoRole] = useState<PhotoRole>(() =>
    photos.length === 0 ? "hero" : "gallery",
  );

  const [uploading, setUploading] = useState(false);
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // State edit metadata foto
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editOrder, setEditOrder] = useState("0");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validationError = validateGalleryFile(file);
    if (validationError) {
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setErrorMsg(validationError);
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (uploading) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedFile) {
      setErrorMsg("Silakan pilih file foto terlebih dahulu (JPEG, PNG, atau WebP).");
      return;
    }

    const parsedOrder = Number(displayOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setErrorMsg("Urutan foto harus berupa bilangan bulat minimal 0.");
      return;
    }

    setUploading(true);
    try {
      await uploadGalleryPhoto({
        orderId,
        file: selectedFile,
        caption: normalizeOptionalText(caption),
        altText: normalizeOptionalText(altText),
        displayOrder: parsedOrder,
        isCover,
        photoRole,
      });

      setSelectedFile(null);
      setCaption("");
      setAltText("");
      setDisplayOrder(String(photos.length + 1));
      setIsCover(false);
      setPhotoRole("gallery");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccessMsg("Foto berhasil diunggah ke Storage private wedding-galleries.");
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengunggah foto galeri.",
      );
    } finally {
      setUploading(false);
    }
  };

  const startEditMeta = (photo: GalleryItemWithUrl) => {
    setEditingPhotoId(photo.id);
    setEditCaption(photo.caption ?? "");
    setEditAltText(photo.alt_text ?? "");
    setEditOrder(String(photo.display_order));
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSaveMeta = async (photoId: string) => {
    if (busyPhotoId) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const parsedOrder = Number(editOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setErrorMsg("Urutan foto harus berupa bilangan bulat minimal 0.");
      return;
    }

    setBusyPhotoId(photoId);
    try {
      await updateGalleryMetadata(photoId, orderId, {
        caption: normalizeOptionalText(editCaption),
        alt_text: normalizeOptionalText(editAltText),
        display_order: parsedOrder,
      });
      setEditingPhotoId(null);
      setSuccessMsg("Metadata foto berhasil diperbarui.");
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui metadata foto.",
      );
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleSetCover = async (photoId: string) => {
    if (busyPhotoId) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyPhotoId(photoId);

    try {
      await setGalleryCover(orderId, photoId);
      setSuccessMsg("Foto cover utama berhasil diperbarui.");
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengatur foto cover.",
      );
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleMoveOrder = async (photo: GalleryItemWithUrl, direction: -1 | 1) => {
    if (busyPhotoId) return;
    const index = photos.findIndex((item) => item.id === photo.id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= photos.length) return;

    const reordered = [...photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyPhotoId(photo.id);
    try {
      await Promise.all(
        reordered.map((item, idx) =>
          item.display_order !== idx
            ? updateGalleryMetadata(item.id, orderId, {
                caption: item.caption,
                alt_text: item.alt_text,
                display_order: idx,
              })
            : Promise.resolve(item),
        ),
      );
      setSuccessMsg("Urutan foto berhasil diperbarui.");
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengubah urutan foto.",
      );
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleRoleChange = async (photo: GalleryItemWithUrl, nextRole: PhotoRole) => {
    if (busyPhotoId) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyPhotoId(photo.id);
    try {
      await updateGalleryPhotoRole(photo.id, orderId, nextRole);
      setSuccessMsg(`Lokasi foto diubah ke ${PHOTO_ROLE_LABEL_MAP[nextRole]}.`);
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengubah lokasi foto.",
      );
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleDelete = async (photo: GalleryItemWithUrl) => {
    if (busyPhotoId) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyPhotoId(photo.id);

    try {
      const result = await deleteGalleryPhoto(orderId, photo);
      setConfirmDeleteId(null);
      if (result.storageWarning) {
        setErrorMsg(result.storageWarning);
      } else {
        setSuccessMsg("Foto berhasil dihapus dari database dan Storage.");
      }
      await onReload();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menghapus foto galeri.",
      );
    } finally {
      setBusyPhotoId(null);
    }
  };

  return (
    <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6 sm:p-8">
      <div className="border-b border-[#e9e0d5] pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
          Tabel galleries &amp; Private Bucket wedding-galleries
        </p>
        <h2 className="mt-1.5 text-3xl text-[#28231f]">Galeri Foto Mempelai</h2>
        <p className="mt-1 text-xs text-[#8e8175]">
          Foto disimpan pada bucket private menggunakan Signed URL sementara
          (format JPEG, PNG, WebP; maks. 5 MB per file).
        </p>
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

      {/* Upload Form */}
      <form
        onSubmit={(e) => void handleUploadSubmit(e)}
        noValidate
        className="mt-6 grid gap-4 border border-[#c8b28d]/70 bg-[#f8f6f1] p-5 sm:grid-cols-2 sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#40362f] sm:col-span-2">
          Unggah Foto Baru
        </p>

        <div className="sm:col-span-2">
          <label
            htmlFor="gallery-file-input"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Pilih File Gambar (JPEG, PNG, WebP · Maks. 5 MB) *
          </label>
          <input
            ref={fileInputRef}
            id="gallery-file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleFileChange}
            className="mt-2 block w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2.5 text-xs text-[#28231f] file:mr-4 file:border-0 file:bg-[#40362f] file:px-3.5 file:py-2 file:text-[10px] file:font-semibold file:uppercase file:tracking-[0.14em] file:text-[#f8f6f1]"
          />
          {selectedFile && (
            <p className="mt-1.5 text-[11px] text-[#8e8175]">
              Terpilih: <strong>{selectedFile.name}</strong> (
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="gallery-caption"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Caption Foto
          </label>
          <input
            id="gallery-caption"
            type="text"
            disabled={uploading}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Keterangan singkat foto"
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="gallery-alt"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Alt Text (Aksesibilitas)
          </label>
          <input
            id="gallery-alt"
            type="text"
            disabled={uploading}
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Deskripsi visual foto"
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="gallery-order"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Urutan Tampil (display_order)
          </label>
          <input
            id="gallery-order"
            type="number"
            min={0}
            step={1}
            disabled={uploading}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          />
        </div>

        <div className="flex items-end pb-2">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#40362f]">
            <input
              type="checkbox"
              disabled={uploading}
              checked={isCover}
              onChange={(e) => setIsCover(e.target.checked)}
              className="h-4 w-4 accent-[#40362f]"
            />
            <span>Jadikan sebagai foto cover utama</span>
          </label>
        </div>

        <div>
          <label
            htmlFor="gallery-role"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Taruh di Bagian Undangan
          </label>
          <select
            id="gallery-role"
            disabled={uploading}
            value={photoRole}
            onChange={(e) => {
              const next = e.target.value as PhotoRole;
              setPhotoRole(next);
              if (next === "hero") setIsCover(true);
            }}
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          >
            {PHOTO_ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end sm:col-span-2">
          <button
            type="submit"
            disabled={uploading}
            className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? "Mengunggah..." : "Unggah Foto"}
          </button>
        </div>
      </form>

      {/* Gallery Grid */}
      <div className="mt-7">
        {photos.length === 0 ? (
          <div className="border border-[#e9e0d5] bg-[#f8f6f1] px-6 py-10 text-center">
            <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
              Belum Ada Foto Galeri
            </p>
            <p className="mt-2 text-xs text-[#8e8175]">
              Unggah foto pasangan untuk melengkapi galeri undangan ini.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, index) => {
              const isEditing = editingPhotoId === photo.id;
              const isBusy = busyPhotoId === photo.id;
              const currentRole: PhotoRole = photo.photo_role ?? "gallery";

              return (
                <article
                  key={photo.id}
                  className="flex flex-col justify-between border border-[#e9e0d5] bg-[#f8f6f1]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#e9e0d5]">
                    {photo.thumbUrl ?? photo.signedUrl ? (
                      <img
                        src={photo.thumbUrl ?? photo.signedUrl ?? undefined}
                        alt={photo.alt_text ?? photo.caption ?? "Foto galeri"}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-4 text-center text-xs text-[#8e8175]">
                        Signed URL tidak tersedia
                      </div>
                    )}

                    <div className="absolute left-3 right-3 top-3 flex flex-wrap gap-1.5">
                      <span className="bg-[#28231f]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f8f6f1]">
                        {PHOTO_ROLE_LABEL_MAP[currentRole]}
                      </span>
                      {photo.is_cover && (
                        <span className="border border-[#c8b28d] bg-[#f1ede5] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#28231f]">
                          Cover
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    {isEditing ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                            Caption
                          </label>
                          <input
                            type="text"
                            disabled={isBusy}
                            value={editCaption}
                            onChange={(e) => setEditCaption(e.target.value)}
                            className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-2.5 py-1.5 text-xs text-[#28231f]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            disabled={isBusy}
                            value={editAltText}
                            onChange={(e) => setEditAltText(e.target.value)}
                            className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-2.5 py-1.5 text-xs text-[#28231f]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
                            Urutan
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            disabled={isBusy}
                            value={editOrder}
                            onChange={(e) => setEditOrder(e.target.value)}
                            className="mt-1 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-2.5 py-1.5 text-xs text-[#28231f]"
                          />
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSaveMeta(photo.id)}
                            className="cursor-pointer bg-[#40362f] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f8f6f1] disabled:opacity-60"
                          >
                            {isBusy ? "Menyimpan..." : "Simpan"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPhotoId(null)}
                            className="cursor-pointer border border-[#40362f]/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8e8175]"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2 text-xs">
                          <p className="font-medium text-[#28231f]">
                            {photo.caption ?? "Tanpa caption"}
                          </p>
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8e8175]">
                              Taruh di bagian:
                            </label>
                            <select
                              disabled={isBusy}
                              value={currentRole}
                              onChange={(e) =>
                                void handleRoleChange(photo, e.target.value as PhotoRole)
                              }
                              className="mt-1 w-full border border-[#40362f]/20 bg-white px-2.5 py-1.5 text-xs text-[#28231f]"
                            >
                              {PHOTO_ROLE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e9e0d5] pt-3">
                          <button
                            type="button"
                            disabled={isBusy || index === 0}
                            onClick={() => void handleMoveOrder(photo, -1)}
                            className="cursor-pointer border border-[#40362f]/25 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-40"
                            title="Geser foto lebih awal"
                          >
                            ↑ Naik
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || index === photos.length - 1}
                            onClick={() => void handleMoveOrder(photo, 1)}
                            className="cursor-pointer border border-[#40362f]/25 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-40"
                            title="Geser foto lebih akhir"
                          >
                            ↓ Turun
                          </button>

                          {!photo.is_cover && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleSetCover(photo.id)}
                              className="cursor-pointer border border-[#c8b28d] bg-[#f1ede5] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#40362f] transition hover:bg-[#c8b28d]/30 disabled:opacity-50"
                            >
                              Jadikan Cover
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startEditMeta(photo)}
                            className="cursor-pointer border border-[#40362f]/25 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1]"
                          >
                            Edit
                          </button>

                          {confirmDeleteId === photo.id ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(photo)}
                                className="cursor-pointer border border-[#9c4f44] bg-[#9c4f44] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f8f6f1]"
                              >
                                {isBusy ? "Menghapus..." : "Ya, Hapus"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer border border-[#40362f]/25 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8e8175]"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(photo.id)}
                              className="cursor-pointer border border-[#9c4f44]/35 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b2d24] transition hover:bg-[#f9ecea]"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
