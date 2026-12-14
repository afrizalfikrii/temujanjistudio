import type { PostgrestError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { prepareGalleryImageVariants } from "./imageOptimizer";
import { isValidUuid } from "../types/order";
import {
  validateEventInput,
  validateGalleryFile,
  type CoupleRecord,
  type EventRecord,
  type GalleryItemWithUrl,
  type GalleryRecord,
  type InvitationContentRecord,
  type PhotoRole,
  type RsvpRecord,
  type SaveEventInput,
  type UpdateGalleryMetaInput,
  type UpsertCoupleInput,
  type UpsertInvitationContentInput,
  type WishRecord,
} from "../types/customer";

const GALLERY_BUCKET = "wedding-galleries";
const SIGNED_URL_EXPIRY_SECONDS = 3600;

const COUPLE_COLUMNS =
  "id, order_id, bride_full_name, bride_nickname, bride_father_name, bride_mother_name, groom_full_name, groom_nickname, groom_father_name, groom_mother_name, story, created_at, updated_at";

const EVENT_COLUMNS =
  "id, order_id, event_type, event_name, event_date, start_time, end_time, timezone, venue_name, full_address, maps_url, additional_info, created_at, updated_at";

const CONTENT_COLUMNS =
  "id, order_id, opening_text, quote_text, closing_text, content, theme_settings, created_at, updated_at";

const GALLERY_COLUMNS =
  "id, order_id, storage_path, display_path, thumb_path, caption, alt_text, display_order, is_cover, photo_role, created_at";

const RSVP_COLUMNS =
  "id, order_id, guest_name, attendance, guest_count, guest_phone, created_at, updated_at";

const WISH_COLUMNS =
  "id, order_id, guest_name, message, is_approved, created_at";

function mapCustomerDbError(error: PostgrestError): string {
  if (error.code === "42501" || error.code === "PGRST301") {
    return "Akses ditolak atau sesi admin telah berakhir. Silakan muat ulang atau login kembali.";
  }

  if (error.code === "23505") {
    return "Data unik sudah ada dan tidak boleh duplikat.";
  }

  if (error.code === "23503") {
    return "Pesanan terkait tidak ditemukan.";
  }

  if (error.code === "23514" || error.code === "22P02") {
    return "Format atau nilai data tidak sesuai ketentuan database.";
  }

  return "Gagal memproses data ke server. Silakan coba beberapa saat lagi.";
}

function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "bin";
  }
}

/* ==================== COUPLES ==================== */

export async function getCoupleByOrderId(
  orderId: string,
): Promise<CoupleRecord | null> {
  if (!isValidUuid(orderId)) return null;

  const { data, error } = await supabase
    .from("couples")
    .select(COUPLE_COLUMNS)
    .eq("order_id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return (data as CoupleRecord | null) ?? null;
}

export async function upsertCouple(
  orderId: string,
  input: UpsertCoupleInput,
): Promise<CoupleRecord> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const brideFull = input.bride_full_name.trim();
  const groomFull = input.groom_full_name.trim();

  if (brideFull.length < 2) {
    throw new Error("Nama lengkap mempelai wanita wajib diisi (min. 2 karakter).");
  }

  if (groomFull.length < 2) {
    throw new Error("Nama lengkap mempelai pria wajib diisi (min. 2 karakter).");
  }

  const { data, error } = await supabase
    .from("couples")
    .upsert(
      {
        order_id: orderId,
        bride_full_name: brideFull,
        bride_nickname: input.bride_nickname,
        bride_father_name: input.bride_father_name,
        bride_mother_name: input.bride_mother_name,
        groom_full_name: groomFull,
        groom_nickname: input.groom_nickname,
        groom_father_name: input.groom_father_name,
        groom_mother_name: input.groom_mother_name,
        story: input.story,
      },
      { onConflict: "order_id" },
    )
    .select(COUPLE_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(
      error
        ? mapCustomerDbError(error)
        : "Gagal menyimpan data pasangan.",
    );
  }

  return data as CoupleRecord;
}

/* ==================== EVENTS ==================== */

export async function listEventsByOrderId(
  orderId: string,
): Promise<EventRecord[]> {
  if (!isValidUuid(orderId)) return [];

  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("order_id", orderId)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true, nullsFirst: false });

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return (data ?? []) as EventRecord[];
}

export async function createEvent(
  orderId: string,
  input: SaveEventInput,
): Promise<EventRecord> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const validationError = validateEventInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const { data, error } = await supabase
    .from("events")
    .insert({
      order_id: orderId,
      event_type: input.event_type,
      event_name: input.event_name,
      event_date: input.event_date,
      start_time: input.start_time,
      end_time: input.end_time,
      timezone: input.timezone.trim(),
      venue_name: input.venue_name,
      full_address: input.full_address,
      maps_url: input.maps_url,
      additional_info: input.additional_info,
    })
    .select(EVENT_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(
      error ? mapCustomerDbError(error) : "Gagal menambahkan acara baru.",
    );
  }

  return data as EventRecord;
}

export async function updateEvent(
  eventId: string,
  orderId: string,
  input: SaveEventInput,
): Promise<EventRecord> {
  if (!isValidUuid(eventId) || !isValidUuid(orderId)) {
    throw new Error("ID acara atau pesanan tidak valid.");
  }

  const validationError = validateEventInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const { data, error } = await supabase
    .from("events")
    .update({
      event_type: input.event_type,
      event_name: input.event_name,
      event_date: input.event_date,
      start_time: input.start_time,
      end_time: input.end_time,
      timezone: input.timezone.trim(),
      venue_name: input.venue_name,
      full_address: input.full_address,
      maps_url: input.maps_url,
      additional_info: input.additional_info,
    })
    .eq("id", eventId)
    .eq("order_id", orderId)
    .select(EVENT_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  if (!data) {
    throw new Error("Data acara tidak ditemukan.");
  }

  return data as EventRecord;
}

export async function deleteEvent(
  eventId: string,
  orderId: string,
): Promise<void> {
  if (!isValidUuid(eventId) || !isValidUuid(orderId)) {
    throw new Error("ID acara atau pesanan tidak valid.");
  }

  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId)
    .eq("order_id", orderId);

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }
}

/* ==================== INVITATION CONTENT ==================== */

export async function getInvitationContentByOrderId(
  orderId: string,
): Promise<InvitationContentRecord | null> {
  if (!isValidUuid(orderId)) return null;

  const { data, error } = await supabase
    .from("invitation_content")
    .select(CONTENT_COLUMNS)
    .eq("order_id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return (data as InvitationContentRecord | null) ?? null;
}

export async function upsertInvitationContent(
  orderId: string,
  input: UpsertInvitationContentInput,
): Promise<InvitationContentRecord> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { data, error } = await supabase
    .from("invitation_content")
    .upsert(
      {
        order_id: orderId,
        opening_text: input.opening_text,
        quote_text: input.quote_text,
        closing_text: input.closing_text,
        content: input.content,
        theme_settings: input.theme_settings,
      },
      { onConflict: "order_id" },
    )
    .select(CONTENT_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(
      error
        ? mapCustomerDbError(error)
        : "Gagal menyimpan konten undangan.",
    );
  }

  return data as InvitationContentRecord;
}

/* ==================== GALLERIES & PRIVATE STORAGE ==================== */

export async function listGalleryWithSignedUrls(
  orderId: string,
): Promise<GalleryItemWithUrl[]> {
  if (!isValidUuid(orderId)) return [];

  const { data, error } = await supabase
    .from("galleries")
    .select(GALLERY_COLUMNS)
    .eq("order_id", orderId)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  const rows = (data ?? []) as GalleryRecord[];
  if (rows.length === 0) {
    return [];
  }

  const pathsToSign = Array.from(
    new Set(
      rows.flatMap((row) => {
        const previewPath = row.thumb_path ?? row.display_path ?? row.storage_path;
        return [previewPath, row.storage_path];
      }),
    ),
  );
  const { data: signedData, error: signedError } = await supabase.storage
    .from(GALLERY_BUCKET)
    .createSignedUrls(pathsToSign, SIGNED_URL_EXPIRY_SECONDS);

  if (signedError || !signedData) {
    return rows.map((row) => ({ ...row, signedUrl: null, thumbUrl: null, originalUrl: null }));
  }

  const urlByPath = new Map<string, string | null>();
  for (const item of signedData) {
    if (item.path) {
      urlByPath.set(item.path, item.signedUrl ?? null);
    }
  }

  return rows.map((row) => {
    const previewPath = row.thumb_path ?? row.display_path ?? row.storage_path;
    const thumbUrl = urlByPath.get(previewPath) ?? null;
    return {
      ...row,
      signedUrl: thumbUrl,
      thumbUrl,
      originalUrl: urlByPath.get(row.storage_path) ?? null,
    };
  });
}

export async function uploadGalleryPhoto(params: {
  orderId: string;
  file: File;
  caption: string | null;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
  photoRole?: PhotoRole;
}): Promise<GalleryRecord> {
  if (!isValidUuid(params.orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const fileError = validateGalleryFile(params.file);
  if (fileError) {
    throw new Error(fileError);
  }

  if (!Number.isInteger(params.displayOrder) || params.displayOrder < 0) {
    throw new Error("Urutan foto harus berupa bilangan bulat >= 0.");
  }

  const prepared = await prepareGalleryImageVariants(params.file);
  const ext = getExtensionFromMime(params.file.type);
  const baseUuid = crypto.randomUUID();
  const storagePath = `orders/${params.orderId}/${baseUuid}.${ext}`;
  const displayPath = prepared.displayFile
    ? `orders/${params.orderId}/${baseUuid}-display.webp`
    : null;
  const thumbPath = prepared.thumbFile
    ? `orders/${params.orderId}/${baseUuid}-thumb.webp`
    : null;

  const uploadedPaths: string[] = [];
  const uploadTargets: Array<{ path: string; file: File }> = [
    { path: storagePath, file: prepared.originalFile },
    ...(displayPath && prepared.displayFile
      ? [{ path: displayPath, file: prepared.displayFile }]
      : []),
    ...(thumbPath && prepared.thumbFile
      ? [{ path: thumbPath, file: prepared.thumbFile }]
      : []),
  ];

  for (const target of uploadTargets) {
    const { error: uploadError } = await supabase.storage
      .from(GALLERY_BUCKET)
      .upload(target.path, target.file, {
        contentType: target.file.type,
        upsert: false,
      });

    if (uploadError) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(GALLERY_BUCKET).remove(uploadedPaths);
      }
      throw new Error(
        "Gagal mengunggah file ke Storage. Pastikan ukuran <= 5 MB dan format JPEG/PNG/WebP.",
      );
    }
    uploadedPaths.push(target.path);
  }

  const effectiveRole: PhotoRole = params.photoRole ?? "gallery";
  const effectiveIsCover = effectiveRole === "hero" ? true : params.isCover;

  if (effectiveIsCover) {
    const { error: resetCoverError } = await supabase
      .from("galleries")
      .update({ is_cover: false })
      .eq("order_id", params.orderId)
      .eq("is_cover", true);

    if (resetCoverError) {
      await supabase.storage.from(GALLERY_BUCKET).remove([storagePath]);
      throw new Error(mapCustomerDbError(resetCoverError));
    }
  }

  if (effectiveRole !== "gallery") {
    const { error: resetRoleError } = await supabase
      .from("galleries")
      .update({ photo_role: "gallery" })
      .eq("order_id", params.orderId)
      .eq("photo_role", effectiveRole);

    if (resetRoleError) {
      await supabase.storage.from(GALLERY_BUCKET).remove(uploadedPaths);
      throw new Error(mapCustomerDbError(resetRoleError));
    }
  }

  const { data, error: insertError } = await supabase
    .from("galleries")
    .insert({
      order_id: params.orderId,
      storage_path: storagePath,
      display_path: displayPath,
      thumb_path: thumbPath,
      caption: params.caption,
      alt_text: params.altText,
      display_order: params.displayOrder,
      is_cover: effectiveIsCover,
      photo_role: effectiveRole,
    })
    .select(GALLERY_COLUMNS)
    .single();

  if (insertError || !data) {
    // Rollback seluruh file yang terlanjur terunggah agar tidak menjadi file yatim di Storage private.
    await supabase.storage.from(GALLERY_BUCKET).remove(uploadedPaths);
    throw new Error(
      insertError
        ? mapCustomerDbError(insertError)
        : "Gagal menyimpan metadata galeri ke database.",
    );
  }

  return data as GalleryRecord;
}

export async function updateGalleryMetadata(
  galleryId: string,
  orderId: string,
  input: UpdateGalleryMetaInput,
): Promise<GalleryRecord> {
  if (!isValidUuid(galleryId) || !isValidUuid(orderId)) {
    throw new Error("ID foto atau pesanan tidak valid.");
  }

  if (!Number.isInteger(input.display_order) || input.display_order < 0) {
    throw new Error("Urutan foto harus berupa bilangan bulat >= 0.");
  }

  const { data, error } = await supabase
    .from("galleries")
    .update({
      caption: input.caption,
      alt_text: input.alt_text,
      display_order: input.display_order,
    })
    .eq("id", galleryId)
    .eq("order_id", orderId)
    .select(GALLERY_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  if (!data) {
    throw new Error("Foto galeri tidak ditemukan.");
  }

  return data as GalleryRecord;
}

export async function updateGalleryPhotoRole(
  galleryId: string,
  orderId: string,
  photoRole: PhotoRole,
): Promise<GalleryRecord> {
  if (!isValidUuid(galleryId) || !isValidUuid(orderId)) {
    throw new Error("ID foto atau pesanan tidak valid.");
  }

  if (photoRole !== "gallery") {
    const { error: resetRoleErr } = await supabase
      .from("galleries")
      .update({ photo_role: "gallery" })
      .eq("order_id", orderId)
      .eq("photo_role", photoRole)
      .neq("id", galleryId);
    if (resetRoleErr) {
      throw new Error(mapCustomerDbError(resetRoleErr));
    }
  }

  if (photoRole === "hero") {
    const { error: resetCoverErr } = await supabase
      .from("galleries")
      .update({ is_cover: false })
      .eq("order_id", orderId)
      .eq("is_cover", true)
      .neq("id", galleryId);
    if (resetCoverErr) {
      throw new Error(mapCustomerDbError(resetCoverErr));
    }
  }

  const { data, error } = await supabase
    .from("galleries")
    .update({
      photo_role: photoRole,
      ...(photoRole === "hero" ? { is_cover: true } : {}),
    })
    .eq("id", galleryId)
    .eq("order_id", orderId)
    .select(GALLERY_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }
  if (!data) {
    throw new Error("Foto tidak ditemukan.");
  }
  return data as GalleryRecord;
}

export async function setGalleryCover(
  orderId: string,
  galleryId: string,
): Promise<void> {
  if (!isValidUuid(orderId) || !isValidUuid(galleryId)) {
    throw new Error("ID foto atau pesanan tidak valid.");
  }

  const { error: resetError } = await supabase
    .from("galleries")
    .update({ is_cover: false })
    .eq("order_id", orderId)
    .eq("is_cover", true);

  if (resetError) {
    throw new Error(mapCustomerDbError(resetError));
  }

  const { data, error: setError } = await supabase
    .from("galleries")
    .update({ is_cover: true })
    .eq("id", galleryId)
    .eq("order_id", orderId)
    .select("id")
    .maybeSingle();

  if (setError) {
    throw new Error(mapCustomerDbError(setError));
  }

  if (!data) {
    throw new Error("Foto galeri tidak ditemukan.");
  }
}

export async function deleteGalleryPhoto(
  orderId: string,
  photo: Pick<GalleryRecord, "id" | "storage_path" | "display_path" | "thumb_path">,
): Promise<{ storageWarning?: string }> {
  if (!isValidUuid(orderId) || !isValidUuid(photo.id)) {
    throw new Error("ID foto atau pesanan tidak valid.");
  }

  // 1. Hapus seluruh varian file (original, display, thumb) dari Storage TERLEBIH DAHULU
  const pathsToRemove = [
    photo.storage_path,
    photo.display_path,
    photo.thumb_path,
  ].filter((p): p is string => typeof p === "string" && p.trim().length > 0);

  if (pathsToRemove.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(GALLERY_BUCKET)
      .remove(pathsToRemove);

    if (storageError) {
      throw new Error(
        "Gagal menghapus file dari Storage private. Record database dipertahankan agar Anda dapat mencoba hapus ulang.",
      );
    }
  }

  // 2. Baru hapus record database setelah file Storage aman terhapus
  const { data, error: dbError } = await supabase
    .from("galleries")
    .delete()
    .eq("id", photo.id)
    .eq("order_id", orderId)
    .select("id")
    .maybeSingle();

  if (dbError) {
    throw new Error(mapCustomerDbError(dbError));
  }

  if (!data) {
    throw new Error("Foto galeri tidak ditemukan atau sudah dihapus.");
  }

  return {};
}


/* ------------------------------------------------------------------ */
/* RSVP & Ucapan Tamu (Moderasi Admin)                                */
/* ------------------------------------------------------------------ */

export async function listRsvpsByOrderId(orderId: string): Promise<RsvpRecord[]> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { data, error } = await supabase
    .from("rsvps")
    .select(RSVP_COLUMNS)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return (data ?? []) as RsvpRecord[];
}

export async function deleteRsvp(rsvpId: string): Promise<void> {
  if (!isValidUuid(rsvpId)) {
    throw new Error("ID RSVP tidak valid.");
  }

  const { error } = await supabase.from("rsvps").delete().eq("id", rsvpId);
  if (error) {
    throw new Error(mapCustomerDbError(error));
  }
}

export async function listWishesByOrderId(orderId: string): Promise<WishRecord[]> {
  if (!isValidUuid(orderId)) {
    throw new Error("ID pesanan tidak valid.");
  }

  const { data, error } = await supabase
    .from("wishes")
    .select(WISH_COLUMNS)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return (data ?? []) as WishRecord[];
}

export async function setWishApproval(
  wishId: string,
  isApproved: boolean,
): Promise<WishRecord> {
  if (!isValidUuid(wishId)) {
    throw new Error("ID ucapan tidak valid.");
  }

  const { data, error } = await supabase
    .from("wishes")
    .update({ is_approved: isApproved })
    .eq("id", wishId)
    .select(WISH_COLUMNS)
    .single();

  if (error) {
    throw new Error(mapCustomerDbError(error));
  }

  return data as WishRecord;
}

export async function deleteWish(wishId: string): Promise<void> {
  if (!isValidUuid(wishId)) {
    throw new Error("ID ucapan tidak valid.");
  }

  const { error } = await supabase.from("wishes").delete().eq("id", wishId);
  if (error) {
    throw new Error(mapCustomerDbError(error));
  }
}
