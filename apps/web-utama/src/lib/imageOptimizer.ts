/**
 * Utilitas optimasi gambar di browser sebelum diunggah ke Storage private.
 * Menghasilkan versi Display (maks. 1500 px WebP) dan Thumbnail (maks. 640 px WebP)
 * tanpa mengubah file original maupun memotong orientasi/rasio asli foto.
 */

export interface PreparedGalleryVariants {
  originalFile: File;
  displayFile: File | null;
  thumbFile: File | null;
}

const DISPLAY_MAX_DIMENSION = 1500;
const DISPLAY_WEBP_QUALITY = 0.83;
const THUMB_MAX_DIMENSION = 640;
const THUMB_WEBP_QUALITY = 0.8;

function stripExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx > 0 ? filename.slice(0, idx) : filename;
}

async function decodeImageSource(
  file: File,
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      try {
        const bitmap = await createImageBitmap(file);
        return {
          width: bitmap.width,
          height: bitmap.height,
          draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
          cleanup: () => bitmap.close(),
        };
      } catch {
        // Lanjut ke fallback HTMLImageElement
      }
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function renderWebpVariant(
  source: { width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void },
  maxDimension: number,
  quality: number,
  targetName: string,
): Promise<File | null> {
  if (source.width <= 0 || source.height <= 0) return null;

  const longestSide = Math.max(source.width, source.height);
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
  const targetWidth = Math.max(1, Math.round(source.width * scale));
  const targetHeight = Math.max(1, Math.round(source.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  source.draw(ctx, targetWidth, targetHeight);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), "image/webp", quality);
  });

  if (!blob || blob.type !== "image/webp" || blob.size <= 0) {
    return null;
  }

  return new File([blob], targetName, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}

export async function prepareGalleryImageVariants(
  originalFile: File,
): Promise<PreparedGalleryVariants> {
  if (typeof document === "undefined") {
    return { originalFile, displayFile: null, thumbFile: null };
  }

  const baseName = stripExtension(originalFile.name || "foto");
  let decoded: Awaited<ReturnType<typeof decodeImageSource>> | null = null;

  try {
    decoded = await decodeImageSource(originalFile);
    const displayFile = await renderWebpVariant(
      decoded,
      DISPLAY_MAX_DIMENSION,
      DISPLAY_WEBP_QUALITY,
      `${baseName}-display.webp`,
    );
    const thumbFile = await renderWebpVariant(
      decoded,
      THUMB_MAX_DIMENSION,
      THUMB_WEBP_QUALITY,
      `${baseName}-thumb.webp`,
    );

    return {
      originalFile,
      displayFile: displayFile && displayFile.size <= 2 * 1024 * 1024 ? displayFile : null,
      thumbFile: thumbFile && thumbFile.size <= 1 * 1024 * 1024 ? thumbFile : null,
    };
  } catch {
    return { originalFile, displayFile: null, thumbFile: null };
  } finally {
    decoded?.cleanup();
  }
}
