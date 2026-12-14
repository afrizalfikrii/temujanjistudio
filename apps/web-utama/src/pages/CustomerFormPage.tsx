import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { Link, useParams } from "react-router-dom";
import {
  getThemeFieldSupport,
  type FamilyInfoContent,
  type InvitationExtrasContent,
} from "@temu-janji/shared";
import { createStoryDraftId } from "../components/admin/customers/StoryTimelineEditor";
import { StepCouple } from "../components/customer-form/StepCouple";
import { StepEvents } from "../components/customer-form/StepEvents";
import { StepFamily } from "../components/customer-form/StepFamily";
import { StepGallery } from "../components/customer-form/StepGallery";
import { StepReviewConfirm } from "../components/customer-form/StepReviewConfirm";
import { StepStoryContent } from "../components/customer-form/StepStoryContent";
import { StepThemeExtras } from "../components/customer-form/StepThemeExtras";
import {
  CUSTOMER_FORM_STEPS,
  createEmptyDraft,
  toStoryPayload,
  type EventDraft,
  type FormDraftState,
} from "../components/customer-form/types";
import {
  CustomerTokenError,
  deleteCustomerGalleryPhoto,
  fetchCustomerFormSession,
  submitCustomerForm,
  updateCustomerGalleryPhotoRole,
  uploadCustomerGalleryPhoto,
} from "../lib/formTokens";
import { prepareGalleryImageVariants } from "../lib/imageOptimizer";
import {
  EVENT_TYPE_LABEL_MAP,
  formatTimeForInput,
  normalizeOptionalText,
  validateEventInput,
  validateGalleryFile,
  type EventType,
  type GalleryItemWithUrl,
  type PhotoRole,
} from "../types/customer";
import type {
  CustomerFormEventPayload,
  CustomerFormOrderSummary,
  CustomerTokenErrorCode,
} from "../types/formToken";
import { TEMPLATE_LABEL_MAP } from "../types/order";

const DEFAULT_MAX_GALLERY_PHOTOS = 12;

async function computeDraftStorageKey(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  const hex = Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `tj_customer_draft_${hex}`;
}

function isFatalTokenErrorCode(code: CustomerTokenErrorCode): boolean {
  return (
    code === "invalid" ||
    code === "expired" ||
    code === "used" ||
    code === "revoked" ||
    code === "unavailable"
  );
}

function getActionErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof CustomerTokenError) {
    if (err.message.trim().length > 0) {
      return err.message;
    }
    switch (err.code) {
      case "gallery_limit":
        return "Batas maksimal 12 foto per pesanan telah tercapai.";
      case "payload_too_large":
        return "Ukuran permintaan terlalu besar. Pastikan foto maksimal 5 MB.";
      case "validation_error":
        return "Data yang diisi tidak valid. Mohon periksa kembali isian Anda.";
      case "internal_error":
        return "Terjadi gangguan pada server. Silakan coba lagi beberapa saat lagi.";
      default:
        return fallback;
    }
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  return fallback;
}

function getTokenErrorDisplay(
  code: CustomerTokenErrorCode,
  rawMessage: string,
): { title: string; description: string } {
  switch (code) {
    case "expired":
      return {
        title: "Tautan Formulir Sudah Kedaluwarsa",
        description:
          "Masa berlaku tautan 7 hari telah berakhir. Silakan hubungi tim Temu Janji Studio melalui WhatsApp untuk meminta tautan formulir baru.",
      };
    case "used":
      return {
        title: "Formulir Sudah Pernah Dikirim",
        description:
          "Tautan formulir ini hanya berlaku satu kali dan data Anda telah tersimpan. Jika ada revisi data, silakan hubungi admin Temu Janji Studio.",
      };
    case "revoked":
      return {
        title: "Tautan Formulir Telah Dicabut",
        description:
          "Tautan ini sudah tidak aktif karena telah dicabut oleh admin. Gunakan tautan terbaru yang dikirimkan Studio.",
      };
    case "invalid":
      return {
        title: "Tautan Formulir Tidak Valid",
        description:
          "Periksa kembali tautan yang Anda buka atau hubungi tim Temu Janji Studio untuk mendapatkan tautan yang benar.",
      };
    case "unavailable":
      return {
        title: "Pesanan Tidak Tersedia",
        description:
          rawMessage ||
          "Pesanan sudah dibatalkan atau sudah diterbitkan sehingga formulir tidak dapat digunakan.",
      };
    default:
      return {
        title: "Terjadi Gangguan Server",
        description:
          rawMessage ||
          "Layanan formulir sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.",
      };
  }
}

export function CustomerFormPage() {
  const { token = "" } = useParams<{ token: string }>();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sessionState, setSessionState] = useState<
    "loading" | "ready" | "error" | "submitted"
  >("loading");
  const [tokenError, setTokenError] = useState<{
    code: CustomerTokenErrorCode;
    message: string;
  } | null>(null);
  const [orderSummary, setOrderSummary] =
    useState<CustomerFormOrderSummary | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<FormDraftState>(() => createEmptyDraft());
  const [draftKey, setDraftKey] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<"idle" | "saved">("idle");

  const [photos, setPhotos] = useState<GalleryItemWithUrl[]>([]);
  const [maxGalleryPhotos, setMaxGalleryPhotos] = useState<number>(
    DEFAULT_MAX_GALLERY_PHOTOS,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoAltText, setPhotoAltText] = useState("");
  const [photoIsCover, setPhotoIsCover] = useState(true);
  const [photoRole, setPhotoRole] = useState<PhotoRole>("hero");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [updatingRolePhotoId, setUpdatingRolePhotoId] = useState<string | null>(
    null,
  );
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);

  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [galleryNotice, setGalleryNotice] = useState<string | null>(null);

  const themeSupport = useMemo(
    () => getThemeFieldSupport(orderSummary?.template_slug),
    [orderSummary?.template_slug],
  );

  const applyFatalTokenError = useCallback((err: CustomerTokenError) => {
    setOrderSummary(null);
    setExpiresAt(null);
    setPhotos([]);
    setTokenError({ code: err.code, message: err.message });
    setSessionState("error");
  }, []);

  const refreshGalleryFromBackend = useCallback(async () => {
    try {
      const refreshed = await fetchCustomerFormSession(token);
      const nextPhotos = refreshed.galleries ?? [];
      const nextMax =
        typeof refreshed.max_gallery_photos === "number" &&
        refreshed.max_gallery_photos > 0
          ? refreshed.max_gallery_photos
          : DEFAULT_MAX_GALLERY_PHOTOS;

      setPhotos(nextPhotos);
      setMaxGalleryPhotos(nextMax);
      setPhotoIsCover(nextPhotos.length === 0);
      setExpiresAt(refreshed.expires_at);
    } catch (err) {
      if (err instanceof CustomerTokenError && isFatalTokenErrorCode(err.code)) {
        applyFatalTokenError(err);
      }
    }
  }, [token, applyFatalTokenError]);

  const loadSession = useCallback(async () => {
    setSessionState("loading");
    setTokenError(null);
    setGalleryNotice(null);

    try {
      const [session, storageKey] = await Promise.all([
        fetchCustomerFormSession(token),
        computeDraftStorageKey(token),
      ]);

      const nextPhotos = session.galleries ?? [];
      const nextMax =
        typeof session.max_gallery_photos === "number" &&
        session.max_gallery_photos > 0
          ? session.max_gallery_photos
          : DEFAULT_MAX_GALLERY_PHOTOS;

      setOrderSummary(session.order);
      setExpiresAt(session.expires_at);
      setPhotos(nextPhotos);
      setMaxGalleryPhotos(nextMax);
      setPhotoIsCover(nextPhotos.length === 0);
      setDraftKey(storageKey);

      const baseDraft = createEmptyDraft();
      if (session.couple) {
        baseDraft.brideFullName = session.couple.bride_full_name ?? "";
        baseDraft.brideNickname = session.couple.bride_nickname ?? "";
        baseDraft.brideFatherName = session.couple.bride_father_name ?? "";
        baseDraft.brideMotherName = session.couple.bride_mother_name ?? "";
        baseDraft.groomFullName = session.couple.groom_full_name ?? "";
        baseDraft.groomNickname = session.couple.groom_nickname ?? "";
        baseDraft.groomFatherName = session.couple.groom_father_name ?? "";
        baseDraft.groomMotherName = session.couple.groom_mother_name ?? "";
        baseDraft.story = session.couple.story ?? "";
      }

      if (session.invitation_content) {
        baseDraft.openingText = session.invitation_content.opening_text ?? "";
        baseDraft.quoteText = session.invitation_content.quote_text ?? "";
        baseDraft.closingText = session.invitation_content.closing_text ?? "";
        const contentObj = session.invitation_content.content;
        const rawGift = contentObj?.gift;
        if (rawGift && typeof rawGift === "object" && !Array.isArray(rawGift)) {
          const giftObj = rawGift as Record<string, unknown>;
          baseDraft.giftBankName =
            typeof giftObj.bank_name === "string" ? giftObj.bank_name : "";
          baseDraft.giftAccountNumber =
            typeof giftObj.account_number === "string"
              ? giftObj.account_number
              : "";
          baseDraft.giftAccountHolder =
            typeof giftObj.account_holder === "string"
              ? giftObj.account_holder
              : "";
          baseDraft.giftAddress =
            typeof giftObj.gift_address === "string" ? giftObj.gift_address : "";
          baseDraft.giftMapsUrl =
            typeof giftObj.gift_maps_url === "string"
              ? giftObj.gift_maps_url
              : "";
        }

        const rawStoryItems = contentObj?.story_items;
        if (Array.isArray(rawStoryItems)) {
          baseDraft.storyItems = rawStoryItems
            .map((item) => {
              if (!item || typeof item !== "object" || Array.isArray(item)) {
                return null;
              }
              const obj = item as Record<string, unknown>;
              return {
                id: createStoryDraftId(),
                year: typeof obj.year === "string" ? obj.year : "",
                title: typeof obj.title === "string" ? obj.title : "",
                description:
                  typeof obj.description === "string" ? obj.description : "",
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
        }

        const rawFamily = contentObj?.family_info;
        if (rawFamily && typeof rawFamily === "object" && !Array.isArray(rawFamily)) {
          baseDraft.familyInfo = { ...(rawFamily as FamilyInfoContent) };
        }

        const rawExtras = contentObj?.extras;
        if (rawExtras && typeof rawExtras === "object" && !Array.isArray(rawExtras)) {
          baseDraft.extras = { ...(rawExtras as InvitationExtrasContent) };
        }
      }

      if (session.events && session.events.length > 0) {
        for (const ev of session.events) {
          baseDraft.events[ev.event_type] = {
            enabled: true,
            event_type: ev.event_type,
            event_name:
              ev.event_name ?? EVENT_TYPE_LABEL_MAP[ev.event_type],
            event_date: ev.event_date,
            start_time: formatTimeForInput(ev.start_time),
            end_time: formatTimeForInput(ev.end_time),
            timezone: ev.timezone || "Asia/Jakarta",
            venue_name: ev.venue_name ?? "",
            full_address: ev.full_address ?? "",
            maps_url: ev.maps_url ?? "",
            additional_info: ev.additional_info ?? "",
          };
        }
      }

      try {
        const savedRaw = localStorage.getItem(storageKey);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw) as Partial<FormDraftState>;
          setDraft({
            ...baseDraft,
            ...parsed,
            familyInfo: {
              ...baseDraft.familyInfo,
              ...(parsed.familyInfo ?? {}),
            },
            extras: {
              ...baseDraft.extras,
              ...(parsed.extras ?? {}),
            },
            storyItems: Array.isArray(parsed.storyItems)
              ? parsed.storyItems
              : baseDraft.storyItems,
            events: {
              ...baseDraft.events,
              ...(parsed.events ?? {}),
            },
          });
        } else {
          setDraft(baseDraft);
        }
      } catch {
        setDraft(baseDraft);
      }

      setSessionState("ready");
    } catch (err) {
      if (err instanceof CustomerTokenError) {
        applyFatalTokenError(err);
      } else {
        setOrderSummary(null);
        setExpiresAt(null);
        setPhotos([]);
        setTokenError({
          code: "internal_error",
          message: "Gagal memuat formulir pelanggan. Silakan coba kembali.",
        });
        setSessionState("error");
      }
    }
  }, [token, applyFatalTokenError]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!draftKey || sessionState !== "ready") return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(draft));
        setDraftStatus("saved");
      } catch {
        // Abaikan jika storage browser dibatasi
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draftKey, draft, sessionState]);

  const enabledEvents = useMemo(
    () =>
      (["akad", "resepsi", "ngunduh_mantu", "other"] as const)
        .map((type) => draft.events[type])
        .filter((ev) => ev.enabled),
    [draft.events],
  );

  const validateCurrentStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (draft.brideFullName.trim().length < 2) {
        return "Nama lengkap mempelai wanita wajib diisi (minimal 2 karakter).";
      }
      if (draft.groomFullName.trim().length < 2) {
        return "Nama lengkap mempelai pria wajib diisi (minimal 2 karakter).";
      }
    }

    if (targetStep === 3) {
      if (enabledEvents.length === 0) {
        return "Minimal satu rangkaian acara (seperti Akad Nikah) harus diaktifkan dan diisi tanggalnya.";
      }

      for (const ev of enabledEvents) {
        const label =
          ev.event_name.trim() || EVENT_TYPE_LABEL_MAP[ev.event_type];
        const err = validateEventInput({
          event_type: ev.event_type,
          event_name: normalizeOptionalText(ev.event_name),
          event_date: ev.event_date.trim(),
          start_time: normalizeOptionalText(ev.start_time),
          end_time: normalizeOptionalText(ev.end_time),
          timezone: ev.timezone.trim() || "Asia/Jakarta",
          venue_name: normalizeOptionalText(ev.venue_name),
          full_address: normalizeOptionalText(ev.full_address),
          maps_url: normalizeOptionalText(ev.maps_url),
          additional_info: normalizeOptionalText(ev.additional_info),
        });
        if (err) {
          return `Acara "${label}": ${err}`;
        }
      }
    }

    if (targetStep === 4 && draft.giftMapsUrl.trim()) {
      try {
        const parsed = new URL(draft.giftMapsUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return "Link Google Maps alamat kado harus diawali http:// atau https://.";
        }
      } catch {
        return "Link Google Maps alamat kado tidak valid.";
      }
    }

    return null;
  };

  const handleNextStep = () => {
    setStepError(null);
    const err = validateCurrentStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStep((prev) => Math.min(CUSTOMER_FORM_STEPS.length, prev + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevStep = () => {
    setStepError(null);
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateDraftField = <K extends keyof FormDraftState>(
    key: K,
    value: FormDraftState[K],
  ) => {
    setDraftStatus("idle");
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateInstagramField = (side: "bride" | "groom", value: string) => {
    setDraftStatus("idle");
    setDraft((prev) => {
      const nextFam: FamilyInfoContent = { ...prev.familyInfo };
      const key = side === "bride" ? "bride_instagram" : "groom_instagram";
      if (value.trim()) nextFam[key] = value;
      else delete nextFam[key];
      return { ...prev, familyInfo: nextFam };
    });
  };

  const updateEventField = (
    type: EventType,
    field: keyof EventDraft,
    value: string,
  ) => {
    setDraftStatus("idle");
    setDraft((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [type]: {
          ...prev.events[type],
          [field]: value,
        },
      },
    }));
  };

  const toggleEventEnabled = (type: EventType) => {
    setDraftStatus("idle");
    setDraft((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [type]: {
          ...prev.events[type],
          enabled: !prev.events[type].enabled,
        },
      },
    }));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setStepError(null);
    setGalleryNotice(null);

    if (photos.length >= maxGalleryPhotos) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStepError(
        `Maksimal ${maxGalleryPhotos} foto per pesanan sudah tercapai. Hapus salah satu foto terlebih dahulu jika ingin mengganti.`,
      );
      return;
    }

    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validationError = validateGalleryFile(file);
    if (validationError) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStepError(validationError);
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadPhoto = async () => {
    if (uploadingPhoto) return;
    setStepError(null);
    setGalleryNotice(null);

    if (photos.length >= maxGalleryPhotos) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStepError(
        `Maksimal ${maxGalleryPhotos} foto per pesanan sudah tercapai. Hapus salah satu foto jika ingin mengunggah foto baru.`,
      );
      return;
    }

    if (!selectedFile) {
      setStepError("Pilih file gambar terlebih dahulu (JPEG, PNG, atau WebP).");
      return;
    }

    setUploadingPhoto(true);
    try {
      const prepared = await prepareGalleryImageVariants(selectedFile);
      const uploaded = await uploadCustomerGalleryPhoto({
        token,
        file: prepared.originalFile,
        displayFile: prepared.displayFile,
        thumbFile: prepared.thumbFile,
        caption: normalizeOptionalText(photoCaption),
        altText: normalizeOptionalText(photoAltText),
        displayOrder: photos.length,
        isCover: photoIsCover,
        photoRole,
      });

      setPhotos((prev) => [
        ...prev.map((item) =>
          uploaded.is_cover ? { ...item, is_cover: false } : item,
        ),
        uploaded,
      ]);
      setSelectedFile(null);
      setPhotoCaption("");
      setPhotoAltText("");
      setPhotoIsCover(false);
      setPhotoRole("gallery");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      if (err instanceof CustomerTokenError) {
        if (err.code === "gallery_limit") {
          await refreshGalleryFromBackend();
        } else if (isFatalTokenErrorCode(err.code)) {
          applyFatalTokenError(err);
          return;
        }
      }
      setStepError(
        getActionErrorMessage(err, "Gagal mengunggah foto galeri."),
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleChangePhotoRole = async (photoId: string, nextRole: PhotoRole) => {
    if (updatingRolePhotoId) return;
    setStepError(null);
    setGalleryNotice(null);
    setUpdatingRolePhotoId(photoId);

    try {
      await updateCustomerGalleryPhotoRole({
        token,
        galleryId: photoId,
        photoRole: nextRole,
      });
      setPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId ? { ...item, photo_role: nextRole } : item,
        ),
      );
    } catch (err) {
      if (err instanceof CustomerTokenError && isFatalTokenErrorCode(err.code)) {
        applyFatalTokenError(err);
        return;
      }
      setStepError(getActionErrorMessage(err, "Gagal mengubah lokasi foto."));
    } finally {
      setUpdatingRolePhotoId(null);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (deletingPhotoId) return;
    setStepError(null);
    setGalleryNotice(null);
    setDeletingPhotoId(photoId);

    try {
      await deleteCustomerGalleryPhoto(token, photoId);
      setPhotos((prev) => {
        const remaining = prev.filter((item) => item.id !== photoId);
        if (remaining.length === 0) {
          setPhotoIsCover(true);
        }
        return remaining;
      });
    } catch (err) {
      if (err instanceof CustomerTokenError) {
        if (err.metadataDeleted && err.storageCleanupPending) {
          setPhotos((prev) => prev.filter((item) => item.id !== photoId));
          await refreshGalleryFromBackend();
          setGalleryNotice(
            "Foto sudah dihapus dari formulir, tetapi pembersihan file di penyimpanan privat masih tertunda dan akan ditangani sistem.",
          );
          return;
        }
        if (isFatalTokenErrorCode(err.code)) {
          applyFatalTokenError(err);
          return;
        }
      }
      setStepError(getActionErrorMessage(err, "Gagal menghapus foto galeri."));
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;
    setStepError(null);

    for (const checkStep of [1, 3, 4]) {
      const err = validateCurrentStep(checkStep);
      if (err) {
        setStepError(err);
        setStep(checkStep);
        return;
      }
    }

    if (!confirmed) {
      setStepError(
        "Centang pernyataan konfirmasi terlebih dahulu sebelum mengirim data.",
      );
      return;
    }

    const eventsPayload: CustomerFormEventPayload[] = enabledEvents.map(
      (ev) => ({
        event_type: ev.event_type,
        event_name: normalizeOptionalText(ev.event_name),
        event_date: ev.event_date.trim(),
        start_time: normalizeOptionalText(ev.start_time),
        end_time: normalizeOptionalText(ev.end_time),
        timezone: ev.timezone.trim() || "Asia/Jakarta",
        venue_name: normalizeOptionalText(ev.venue_name),
        full_address: normalizeOptionalText(ev.full_address),
        maps_url: normalizeOptionalText(ev.maps_url),
        additional_info: normalizeOptionalText(ev.additional_info),
      }),
    );

    const hasGift =
      draft.giftBankName.trim() ||
      draft.giftAccountNumber.trim() ||
      draft.giftAccountHolder.trim() ||
      draft.giftAddress.trim() ||
      draft.giftMapsUrl.trim();

    const cleanFamily: FamilyInfoContent = {};
    for (const [k, v] of Object.entries(draft.familyInfo)) {
      if (typeof v === "string") {
        if (v.trim() || k.endsWith("_child_order_text")) {
          (cleanFamily as Record<string, string>)[k] = v.trim();
        }
      }
    }

    const cleanExtras: InvitationExtrasContent = {};
    for (const [k, v] of Object.entries(draft.extras)) {
      if (typeof v === "string" && v.trim()) {
        (cleanExtras as Record<string, string>)[k] = v.trim();
      }
    }

    setSubmitting(true);
    try {
      await submitCustomerForm(token, {
        couple: {
          bride_full_name: draft.brideFullName.trim(),
          bride_nickname: normalizeOptionalText(draft.brideNickname),
          bride_father_name: normalizeOptionalText(draft.brideFatherName),
          bride_mother_name: normalizeOptionalText(draft.brideMotherName),
          groom_full_name: draft.groomFullName.trim(),
          groom_nickname: normalizeOptionalText(draft.groomNickname),
          groom_father_name: normalizeOptionalText(draft.groomFatherName),
          groom_mother_name: normalizeOptionalText(draft.groomMotherName),
          story: normalizeOptionalText(draft.story),
        },
        events: eventsPayload,
        invitation_content: {
          opening_text: normalizeOptionalText(draft.openingText),
          quote_text: normalizeOptionalText(draft.quoteText),
          closing_text: normalizeOptionalText(draft.closingText),
          gift: hasGift
            ? {
                bank_name: normalizeOptionalText(draft.giftBankName) ?? undefined,
                account_number:
                  normalizeOptionalText(draft.giftAccountNumber) ?? undefined,
                account_holder:
                  normalizeOptionalText(draft.giftAccountHolder) ?? undefined,
                gift_address:
                  normalizeOptionalText(draft.giftAddress) ?? undefined,
                gift_maps_url:
                  normalizeOptionalText(draft.giftMapsUrl) ?? undefined,
              }
            : null,
          story_items: toStoryPayload(draft.storyItems),
          family_info:
            Object.keys(cleanFamily).length > 0 ? cleanFamily : null,
          extras: Object.keys(cleanExtras).length > 0 ? cleanExtras : null,
        },
      });

      if (draftKey) {
        try {
          localStorage.removeItem(draftKey);
        } catch {
          // Abaikan
        }
      }

      setSessionState("submitted");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof CustomerTokenError && isFatalTokenErrorCode(err.code)) {
        applyFatalTokenError(err);
        return;
      }
      setStepError(
        getActionErrorMessage(err, "Gagal mengirim data formulir undangan."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionState === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 text-[#40362f]">
        <div className="max-w-md border border-[#e9e0d5] bg-[#f1ede5]/70 p-8 text-center">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            temu janji.
          </p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
            Memvalidasi Tautan Formulir...
          </p>
        </div>
      </div>
    );
  }

  if (sessionState === "error" && tokenError) {
    const info = getTokenErrorDisplay(tokenError.code, tokenError.message);
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-5 py-12 text-[#40362f]">
        <div className="w-full max-w-lg border border-[#c8b28d]/70 bg-[#f1ede5]/75 p-7 text-center sm:p-10">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            temu janji.
          </p>
          <div className="mx-auto my-5 h-px w-12 bg-[#c8b28d]" />
          <h1 className="text-2xl text-[#28231f] sm:text-3xl">{info.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5c5249]">
            {info.description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="button button-outline min-h-[44px]">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (sessionState === "submitted") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-5 py-12 text-[#40362f]">
        <div className="w-full max-w-xl border border-[#c8b28d] bg-[#f1ede5]/80 p-7 text-center sm:p-11">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            temu janji.
          </p>
          <div className="mx-auto my-5 h-px w-12 bg-[#c8b28d]" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5d7052]">
            Data Berhasil Dikirim
          </p>
          <h1 className="mt-2 text-3xl text-[#28231f]">
            Terima Kasih, {draft.brideNickname || draft.brideFullName} &amp;{" "}
            {draft.groomNickname || draft.groomFullName}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#5c5249]">
            Seluruh data pasangan, keluarga, acara, kisah cinta, dan galeri foto
            telah tersimpan dengan aman. Tim Temu Janji Studio akan memeriksa
            dan menyiapkan undangan Anda.
          </p>
          <div className="mt-8">
            <Link to="/" className="button button-dark min-h-[44px]">
              Kunjungi Temu Janji Studio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(
    (step / CUSTOMER_FORM_STEPS.length) * 100,
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8f6f1] px-3 py-5 text-[#40362f] sm:px-6 sm:py-10">
      <div className="mx-auto w-full min-w-0 max-w-4xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e9e0d5] pb-5">
          <div>
            <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
              temu janji.
            </p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
              Formulir Data Undangan
            </p>
          </div>

          {orderSummary && (
            <div className="w-full border border-[#e9e0d5] bg-[#f1ede5]/75 px-4 py-2.5 text-left text-xs sm:w-auto sm:text-right">
              <p className="font-medium text-[#28231f]">
                {orderSummary.customer_name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8e8175]">
                {orderSummary.order_code ?? "Order"} · Tema{" "}
                <strong className="text-[#40362f]">
                  {TEMPLATE_LABEL_MAP[orderSummary.template_slug]}
                </strong>
              </p>
            </div>
          )}
        </header>

        {/* Progress Stepper — Mobile-First */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8e8175]">
            <span>
              Langkah {step} dari {CUSTOMER_FORM_STEPS.length}:{" "}
              <strong className="text-[#28231f]">
                {CUSTOMER_FORM_STEPS[step - 1].title}
              </strong>
            </span>
            <span className="flex items-center gap-2">
              {draftStatus === "saved" && (
                <span className="text-[11px] text-[#334629]">
                  ✓ Draft tersimpan otomatis
                </span>
              )}
              <strong>{progressPercent}%</strong>
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden bg-[#e9e0d5]">
            <div
              className="h-full bg-[#40362f] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Mobile Step Pills (horizontal scroll inside container, zero page overflow) */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-7 sm:overflow-visible">
            {CUSTOMER_FORM_STEPS.map((item) => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id <= step) {
                      setStepError(null);
                      setStep(item.id);
                    }
                  }}
                  className={`min-h-[44px] shrink-0 border px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.1em] transition sm:px-2 sm:text-center ${
                    active
                      ? "border-[#40362f] bg-[#40362f] text-[#f8f6f1]"
                      : completed
                        ? "cursor-pointer border-[#c8b28d] bg-[#f1ede5] text-[#40362f]"
                        : "cursor-default border-[#e9e0d5] text-[#8e8175]/75"
                  }`}
                >
                  <span className="block text-[10px] opacity-80">
                    0{item.id}
                  </span>
                  <span className="whitespace-nowrap">{item.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Card */}
        <main className="mt-5 border border-[#c8b28d]/60 bg-[#f1ede5]/70 p-4 sm:p-8">
          {stepError && (
            <div
              role="alert"
              className="mb-5 border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-sm leading-relaxed text-[#6b2d24]"
            >
              {stepError}
            </div>
          )}

          {galleryNotice && (
            <div
              role="status"
              className="mb-5 border border-[#c8b28d] bg-[#fbf7ee] px-4 py-3 text-sm leading-relaxed text-[#40362f]"
            >
              {galleryNotice}
            </div>
          )}

          {step === 1 && (
            <StepCouple
              draft={draft}
              supportsInstagram={themeSupport.supportsInstagram}
              onUpdateField={updateDraftField}
              onUpdateInstagram={updateInstagramField}
            />
          )}

          {step === 2 && (
            <StepFamily
              draft={draft}
              onUpdateField={updateDraftField}
              onUpdateFamilyInfo={(next) =>
                updateDraftField("familyInfo", next)
              }
            />
          )}

          {step === 3 && (
            <StepEvents
              events={draft.events}
              onToggleEvent={toggleEventEnabled}
              onUpdateEvent={updateEventField}
            />
          )}

          {step === 4 && (
            <StepStoryContent
              draft={draft}
              onUpdateField={updateDraftField}
              onUpdateStoryItems={(items) =>
                updateDraftField("storyItems", items)
              }
            />
          )}

          {step === 5 && (
            <StepGallery
              photos={photos}
              maxGalleryPhotos={maxGalleryPhotos}
              fileInputRef={fileInputRef}
              selectedFile={selectedFile}
              photoCaption={photoCaption}
              photoAltText={photoAltText}
              photoRole={photoRole}
              photoIsCover={photoIsCover}
              uploadingPhoto={uploadingPhoto}
              deletingPhotoId={deletingPhotoId}
              updatingRolePhotoId={updatingRolePhotoId}
              onFileChange={handleFileChange}
              onCaptionChange={setPhotoCaption}
              onAltTextChange={setPhotoAltText}
              onRoleChange={(next) => {
                setPhotoRole(next);
                if (next === "hero") setPhotoIsCover(true);
              }}
              onIsCoverChange={setPhotoIsCover}
              onUploadPhoto={() => void handleUploadPhoto()}
              onChangePhotoRole={(id, role) =>
                void handleChangePhotoRole(id, role)
              }
              onDeletePhoto={(id) => void handleDeletePhoto(id)}
            />
          )}

          {step === 6 && (
            <StepThemeExtras
              templateSlug={orderSummary?.template_slug}
              extras={draft.extras}
              supportsHashtag={themeSupport.supportsHashtag}
              supportsPusakaIntro={themeSupport.supportsPusakaIntro}
              onUpdateExtra={(field, value) => {
                setDraftStatus("idle");
                setDraft((prev) => {
                  const nextExtras = { ...prev.extras };
                  if (value.trim()) nextExtras[field] = value;
                  else delete nextExtras[field];
                  return { ...prev, extras: nextExtras };
                });
              }}
            />
          )}

          {step === 7 && (
            <StepReviewConfirm
              draft={draft}
              enabledEvents={enabledEvents}
              photos={photos}
              confirmed={confirmed}
              onConfirmedChange={setConfirmed}
              onJumpToStep={(target) => {
                setStepError(null);
                setStep(target);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}

          {/* Footer Navigation Buttons */}
          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#e9e0d5] pt-5 sm:flex-row sm:items-center sm:justify-between">
            {step > 1 ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePrevStep}
                className="button button-outline min-h-[44px] w-full cursor-pointer sm:w-auto"
              >
                ← Kembali
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {step < CUSTOMER_FORM_STEPS.length ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="button button-dark min-h-[44px] w-full cursor-pointer sm:w-auto"
              >
                Lanjutkan →
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !confirmed}
                onClick={() => void handleFinalSubmit()}
                className="button button-dark min-h-[44px] w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting ? "Mengirim Data..." : "Kirim Data Undangan"}
              </button>
            )}
          </div>
        </main>

        {expiresAt && (
          <p className="mt-5 text-center text-xs text-[#8e8175]">
            Tautan pribadi ini berlaku hingga{" "}
            {new Intl.DateTimeFormat("id-ID", {
              day: "2-digit",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(expiresAt))}
            .
          </p>
        )}
      </div>
    </div>
  );
}
