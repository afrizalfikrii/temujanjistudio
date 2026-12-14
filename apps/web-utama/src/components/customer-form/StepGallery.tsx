import type { ChangeEvent, RefObject } from "react";
import {
  PHOTO_ROLE_LABEL_MAP,
  PHOTO_ROLE_OPTIONS,
  type GalleryItemWithUrl,
  type PhotoRole,
} from "../../types/customer";

interface StepGalleryProps {
  photos: GalleryItemWithUrl[];
  maxGalleryPhotos: number;
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  photoCaption: string;
  photoAltText: string;
  photoRole: PhotoRole;
  photoIsCover: boolean;
  uploadingPhoto: boolean;
  deletingPhotoId: string | null;
  updatingRolePhotoId: string | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCaptionChange: (value: string) => void;
  onAltTextChange: (value: string) => void;
  onRoleChange: (role: PhotoRole) => void;
  onIsCoverChange: (checked: boolean) => void;
  onUploadPhoto: () => void;
  onChangePhotoRole: (photoId: string, role: PhotoRole) => void;
  onDeletePhoto: (photoId: string) => void;
}

export function StepGallery({
  photos,
  maxGalleryPhotos,
  fileInputRef,
  selectedFile,
  photoCaption,
  photoAltText,
  photoRole,
  photoIsCover,
  uploadingPhoto,
  deletingPhotoId,
  updatingRolePhotoId,
  onFileChange,
  onCaptionChange,
  onAltTextChange,
  onRoleChange,
  onIsCoverChange,
  onUploadPhoto,
  onChangePhotoRole,
  onDeletePhoto,
}: StepGalleryProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e9e0d5] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
            Langkah 5 · Galeri Foto
          </p>
          <h2 className="mt-1 text-2xl text-[#28231f] sm:text-3xl">
            Unggah Foto Undangan
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#5c5249]">
            Format JPEG, PNG, atau WebP (maks. 5 MB per foto, maksimal{" "}
            {maxGalleryPhotos} foto). Sistem otomatis membuat versi ringan agar
            undangan cepat dibuka.
          </p>
        </div>
        <span className="border border-[#c8b28d]/70 bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#40362f]">
          {photos.length} / {maxGalleryPhotos} foto
        </span>
      </div>

      {photos.length >= maxGalleryPhotos && (
        <div className="border border-[#c8b28d] bg-[#fbf7ee] px-4 py-3 text-xs leading-relaxed text-[#40362f]">
          Batas maksimal {maxGalleryPhotos} foto telah tercapai. Hapus salah
          satu foto terlebih dahulu jika ingin mengunggah foto baru.
        </div>
      )}

      <div className="grid min-w-0 gap-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:grid-cols-2 sm:p-5">
        <div className="min-w-0 sm:col-span-2">
          <label
            htmlFor="cf-gallery-file"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Pilih File Foto (Maks. 5 MB)
          </label>
          <input
            id="cf-gallery-file"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
            onChange={onFileChange}
            className="mt-2 block min-h-[44px] w-full max-w-full min-w-0 overflow-hidden border border-[#40362f]/25 bg-[#f8f6f1] px-3 py-2 text-sm text-[#28231f] file:mr-3 file:min-h-[36px] file:border-0 file:bg-[#40362f] file:px-3.5 file:py-2 file:text-[11px] file:font-semibold file:uppercase file:tracking-[0.12em] file:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="cf-gallery-role"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Taruh di Bagian Undangan
          </label>
          <select
            id="cf-gallery-role"
            disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
            value={photoRole}
            onChange={(e) => onRoleChange(e.target.value as PhotoRole)}
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] disabled:opacity-50 sm:text-sm"
          >
            {PHOTO_ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="cf-gallery-caption"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Keterangan Foto <span className="font-normal">(Opsional)</span>
          </label>
          <input
            id="cf-gallery-caption"
            type="text"
            disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
            value={photoCaption}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder="Contoh: Sesi pre-wedding di Yogyakarta"
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] disabled:opacity-50 sm:text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="cf-gallery-alt"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Deskripsi Foto / Alt Text{" "}
            <span className="font-normal">(Opsional)</span>
          </label>
          <input
            id="cf-gallery-alt"
            type="text"
            disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
            value={photoAltText}
            onChange={(e) => onAltTextChange(e.target.value)}
            placeholder="Deskripsi singkat isi foto"
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/25 bg-[#f8f6f1] px-3.5 py-2.5 text-base text-[#28231f] disabled:opacity-50 sm:text-sm"
          />
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#40362f]">
            <input
              type="checkbox"
              disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
              checked={photoIsCover}
              onChange={(e) => onIsCoverChange(e.target.checked)}
              className="h-5 w-5 accent-[#40362f]"
            />
            <span>Jadikan foto utama (cover)</span>
          </label>

          <button
            type="button"
            disabled={
              uploadingPhoto ||
              !selectedFile ||
              photos.length >= maxGalleryPhotos
            }
            onClick={onUploadPhoto}
            className="button button-dark min-h-[44px] w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {uploadingPhoto ? "Mengunggah & Mengoptimalkan..." : "Unggah Foto"}
          </button>
        </div>
      </div>

      {photos.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {photos.map((photo) => {
            const currentRole: PhotoRole = photo.photo_role ?? "gallery";
            return (
              <article
                key={photo.id}
                className="border border-[#e9e0d5] bg-[#f8f6f1]"
              >
                <div className="relative aspect-[4/3] bg-[#e9e0d5]">
                  {photo.signedUrl ? (
                    <img
                      src={photo.thumbUrl ?? photo.signedUrl}
                      alt={photo.alt_text ?? photo.caption ?? "Foto galeri"}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#8e8175]">
                      Pratinjau tidak tersedia
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 bg-[#28231f]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f8f6f1]">
                    {PHOTO_ROLE_LABEL_MAP[currentRole]}
                  </span>
                </div>
                <div className="space-y-2.5 p-3 text-xs">
                  <select
                    aria-label="Taruh di bagian"
                    disabled={updatingRolePhotoId === photo.id}
                    value={currentRole}
                    onChange={(e) =>
                      onChangePhotoRole(photo.id, e.target.value as PhotoRole)
                    }
                    className="min-h-[44px] w-full border border-[#40362f]/20 bg-white px-2.5 py-2 text-sm text-[#28231f]"
                  >
                    {PHOTO_ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[#40362f]">
                      {photo.caption ?? "Foto galeri"}
                    </span>
                    <button
                      type="button"
                      disabled={deletingPhotoId === photo.id}
                      onClick={() => onDeletePhoto(photo.id)}
                      className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6b2d24] underline"
                    >
                      {deletingPhotoId === photo.id ? "..." : "Hapus"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="border border-dashed border-[#c8b28d] bg-[#f8f6f1]/60 p-6 text-center text-sm text-[#8e8175]">
          Belum ada foto yang diunggah. Anda dapat mengunggah foto sekarang atau
          melanjutkannya nanti bersama tim studio.
        </p>
      )}
    </div>
  );
}
