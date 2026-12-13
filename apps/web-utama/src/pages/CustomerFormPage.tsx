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
  CustomerTokenError,
  deleteCustomerGalleryPhoto,
  fetchCustomerFormSession,
  submitCustomerForm,
  updateCustomerGalleryPhotoRole,
  uploadCustomerGalleryPhoto,
} from "../lib/formTokens";
import {
  EVENT_TYPE_LABEL_MAP,
  PHOTO_ROLE_LABEL_MAP,
  PHOTO_ROLE_OPTIONS,
  TIMEZONE_OPTIONS,
  formatEventDateLabel,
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

const STEPS = [
  { id: 1, title: "Data Pasangan" },
  { id: 2, title: "Rangkaian Acara" },
  { id: 3, title: "Cerita & Konten" },
  { id: 4, title: "Galeri Foto" },
  { id: 5, title: "Konfirmasi" },
] as const;

interface EventDraft {
  enabled: boolean;
  event_type: EventType;
  event_name: string;
  event_date: string;
  start_time: string;
  end_time: string;
  timezone: string;
  venue_name: string;
  full_address: string;
  maps_url: string;
  additional_info: string;
}

interface FormDraftState {
  brideFullName: string;
  brideNickname: string;
  brideFatherName: string;
  brideMotherName: string;
  groomFullName: string;
  groomNickname: string;
  groomFatherName: string;
  groomMotherName: string;
  story: string;
  openingText: string;
  quoteText: string;
  closingText: string;
  giftBankName: string;
  giftAccountNumber: string;
  giftAccountHolder: string;
  giftAddress: string;
  giftMapsUrl: string;
  events: Record<EventType, EventDraft>;
}

function createDefaultEvents(): Record<EventType, EventDraft> {
  return {
    akad: {
      enabled: true,
      event_type: "akad",
      event_name: "Akad Nikah",
      event_date: "",
      start_time: "08:00",
      end_time: "10:00",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    resepsi: {
      enabled: true,
      event_type: "resepsi",
      event_name: "Resepsi Pernikahan",
      event_date: "",
      start_time: "11:00",
      end_time: "14:00",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    ngunduh_mantu: {
      enabled: false,
      event_type: "ngunduh_mantu",
      event_name: "Ngunduh Mantu",
      event_date: "",
      start_time: "",
      end_time: "",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
    other: {
      enabled: false,
      event_type: "other",
      event_name: "",
      event_date: "",
      start_time: "",
      end_time: "",
      timezone: "Asia/Jakarta",
      venue_name: "",
      full_address: "",
      maps_url: "",
      additional_info: "",
    },
  };
}

function createEmptyDraft(): FormDraftState {
  return {
    brideFullName: "",
    brideNickname: "",
    brideFatherName: "",
    brideMotherName: "",
    groomFullName: "",
    groomNickname: "",
    groomFatherName: "",
    groomMotherName: "",
    story: "",
    openingText: "",
    quoteText: "",
    closingText: "",
    giftBankName: "",
    giftAccountNumber: "",
    giftAccountHolder: "",
    giftAddress: "",
    giftMapsUrl: "",
    events: createDefaultEvents(),
  };
}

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

const DEFAULT_MAX_GALLERY_PHOTOS = 12;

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
  const [draftSavedNote, setDraftSavedNote] = useState(false);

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
  const [updatingRolePhotoId, setUpdatingRolePhotoId] = useState<string | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);

  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [galleryNotice, setGalleryNotice] = useState<string | null>(null);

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
      // Jika refresh sementara gagal karena jaringan, pertahankan daftar foto lokal saat ini
      // dan jangan menghapus draft formulir pelanggan.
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
        const rawGift = session.invitation_content.content?.gift;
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

  const saveDraftLocally = useCallback(
    (showNotice = false) => {
      if (!draftKey || sessionState !== "ready") return;
      try {
        localStorage.setItem(draftKey, JSON.stringify(draft));
        if (showNotice) {
          setDraftSavedNote(true);
          window.setTimeout(() => setDraftSavedNote(false), 2400);
        }
      } catch {
        // Abaikan jika storage browser dibatasi
      }
    },
    [draftKey, draft, sessionState],
  );

  useEffect(() => {
    saveDraftLocally(false);
  }, [saveDraftLocally]);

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

    if (targetStep === 2) {
      if (enabledEvents.length === 0) {
        return "Minimal satu rangkaian acara (seperti Akad Nikah) harus diaktifkan dan diisi tanggalnya.";
      }

      for (const ev of enabledEvents) {
        const label = ev.event_name.trim() || EVENT_TYPE_LABEL_MAP[ev.event_type];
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

    if (targetStep === 3 && draft.giftMapsUrl.trim()) {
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
    setStep((prev) => Math.min(STEPS.length, prev + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevStep = () => {
    setStepError(null);
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateEventField = <K extends keyof EventDraft>(
    type: EventType,
    field: K,
    value: EventDraft[K],
  ) => {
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
      const uploaded = await uploadCustomerGalleryPhoto({
        token,
        file: selectedFile,
        caption: normalizeOptionalText(photoCaption),
        altText: normalizeOptionalText(photoAltText),
        displayOrder: photos.length,
        isCover: photoIsCover,
        photoRole,
      });

      setPhotos((prev) => [
        ...prev.map((p) => ({
          ...p,
          is_cover: photoIsCover || photoRole === "hero" ? false : p.is_cover,
          photo_role:
            photoRole !== "gallery" && p.photo_role === photoRole
              ? "gallery"
              : p.photo_role,
        })),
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
        if (isFatalTokenErrorCode(err.code)) {
          applyFatalTokenError(err);
          return;
        }
        if (err.code === "gallery_limit") {
          setSelectedFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          if (typeof err.maxCount === "number" && err.maxCount > 0) {
            setMaxGalleryPhotos(err.maxCount);
          }
          setStepError(
            getActionErrorMessage(
              err,
              `Maksimal ${maxGalleryPhotos} foto per pesanan telah tercapai.`,
            ),
          );
          await refreshGalleryFromBackend();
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
    setUpdatingRolePhotoId(photoId);
    try {
      const updated = await updateCustomerGalleryPhotoRole({
        token,
        galleryId: photoId,
        photoRole: nextRole,
      });
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id === updated.id) {
            return { ...p, ...updated };
          }
          return {
            ...p,
            photo_role:
              nextRole !== "gallery" && p.photo_role === nextRole
                ? "gallery"
                : p.photo_role,
            is_cover: nextRole === "hero" ? false : p.is_cover,
          };
        }),
      );
    } catch (err) {
      if (err instanceof CustomerTokenError && isFatalTokenErrorCode(err.code)) {
        applyFatalTokenError(err);
        return;
      }
      setStepError(
        getActionErrorMessage(err, "Gagal mengubah lokasi foto."),
      );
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
          // Metadata foto sudah terhapus di database: pastikan foto tidak lagi tampil
          // dan segera sinkronkan ulang daftar galeri tanpa menghilangkan foto lainnya.
          setPhotos((prev) => prev.filter((item) => item.id !== photoId));
          await refreshGalleryFromBackend();
          setGalleryNotice(
            "Foto sudah dihapus dari formulir, tetapi pembersihan file di penyimpanan privat masih tertunda dan akan ditangani sistem. Anda tidak perlu menghapus foto ini lagi.",
          );
          return;
        }
        if (isFatalTokenErrorCode(err.code)) {
          applyFatalTokenError(err);
          return;
        }
      }
      setStepError(
        getActionErrorMessage(err, "Gagal menghapus foto galeri."),
      );
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;
    setStepError(null);

    const err1 = validateCurrentStep(1);
    if (err1) {
      setStepError(err1);
      setStep(1);
      return;
    }

    const err2 = validateCurrentStep(2);
    if (err2) {
      setStepError(err2);
      setStep(2);
      return;
    }

    const err3 = validateCurrentStep(3);
    if (err3) {
      setStepError(err3);
      setStep(3);
      return;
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
          gift:
            draft.giftBankName.trim() ||
            draft.giftAccountNumber.trim() ||
            draft.giftAccountHolder.trim() ||
            draft.giftAddress.trim() ||
            draft.giftMapsUrl.trim()
              ? {
                  ...(draft.giftBankName.trim()
                    ? { bank_name: draft.giftBankName.trim() }
                    : {}),
                  ...(draft.giftAccountNumber.trim()
                    ? { account_number: draft.giftAccountNumber.trim() }
                    : {}),
                  ...(draft.giftAccountHolder.trim()
                    ? { account_holder: draft.giftAccountHolder.trim() }
                    : {}),
                  ...(draft.giftAddress.trim()
                    ? { gift_address: draft.giftAddress.trim() }
                    : {}),
                  ...(draft.giftMapsUrl.trim()
                    ? { gift_maps_url: draft.giftMapsUrl.trim() }
                    : {}),
                }
              : null,
        },
      });

      if (draftKey) {
        localStorage.removeItem(draftKey);
      }
      setSessionState("submitted");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof CustomerTokenError && isFatalTokenErrorCode(err.code)) {
        applyFatalTokenError(err);
      } else {
        setStepError(
          getActionErrorMessage(
            err,
            "Gagal mengirim data undangan. Silakan coba kembali.",
          ),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionState === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 text-[#40362f]">
        <div className="w-full max-w-md border border-[#e9e0d5] bg-[#f1ede5]/75 px-8 py-12 text-center">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            temu janji.
          </p>
          <div className="mx-auto mt-5 h-px w-12 bg-[#c8b28d]" />
          <p className="mt-5 text-xs tracking-wide text-[#8e8175]">
            Memeriksa keabsahan tautan formulir Anda...
          </p>
        </div>
      </div>
    );
  }

  if (sessionState === "error" && tokenError) {
    const display = getTokenErrorDisplay(tokenError.code, tokenError.message);
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-12 text-[#40362f]">
        <div className="w-full max-w-lg border border-[#c8b28d]/60 bg-[#f1ede5]/80 p-8 text-center sm:p-11">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
            temu janji. · Formulir Pelanggan
          </p>
          <h1 className="mt-4 text-3xl text-[#28231f] sm:text-4xl">
            {display.title}
          </h1>
          <div className="mx-auto mt-5 h-px w-12 bg-[#c8b28d]" />
          <p className="mt-5 text-sm leading-relaxed text-[#40362f]/85">
            {display.description}
          </p>
          <Link to="/" className="button button-dark mt-8">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  if (sessionState === "submitted") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-12 text-[#40362f]">
        <div className="w-full max-w-lg border border-[#5d7052]/40 bg-[#f1ede5]/85 p-8 text-center sm:p-11">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#334629]">
            Terima Kasih · Data Diterima
          </p>
          <h1 className="mt-4 text-4xl text-[#28231f]">
            Data Undangan Berhasil Dikirim
          </h1>
          <div className="mx-auto mt-5 h-px w-12 bg-[#c8b28d]" />
          <p className="mt-5 text-sm leading-relaxed text-[#40362f]/85">
            Terima kasih, <strong>{orderSummary?.customer_name}</strong>.
            Seluruh data pasangan, rangkaian acara, teks undangan, dan galeri
            foto telah tersimpan aman di Temu Janji Studio untuk pesanan{" "}
            <strong className="font-mono">{orderSummary?.order_code}</strong>.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#8e8175]">
            Tim studio kami akan memeriksa kelengkapan data Anda dan segera
            menghubungi melalui WhatsApp saat pratinjau undangan siap.
          </p>
          <Link to="/" className="button button-dark mt-8">
            Kunjungi Temu Janji Studio
          </Link>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round((step / STEPS.length) * 100);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8f6f1] px-3 py-6 text-[#40362f] sm:px-8 sm:py-12">
      <div className="mx-auto w-full min-w-0 max-w-4xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e0d5] pb-6">
          <div>
            <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
              temu janji.
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
              Formulir Data Undangan Digital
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

        {/* Progress Stepper */}
        <div className="mt-7">
          <div className="flex items-center justify-between text-[11px] text-[#8e8175]">
            <span>
              Langkah {step} dari {STEPS.length}:{" "}
              <strong className="text-[#28231f]">{STEPS[step - 1].title}</strong>
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#e9e0d5]">
            <div
              className="h-full bg-[#40362f] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {STEPS.map((item) => {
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
                  className={`border px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                    active
                      ? "border-[#40362f] bg-[#40362f] text-[#f8f6f1]"
                      : completed
                        ? "cursor-pointer border-[#c8b28d] bg-[#f1ede5] text-[#40362f]"
                        : "cursor-default border-[#e9e0d5] text-[#8e8175]/75"
                  }`}
                >
                  0{item.id} · {item.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Card */}
        <main className="mt-7 border border-[#c8b28d]/60 bg-[#f1ede5]/70 p-6 sm:p-9">
          {stepError && (
            <div
              role="alert"
              className="mb-6 border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
            >
              {stepError}
            </div>
          )}

          {galleryNotice && (
            <div
              role="status"
              className="mb-6 border border-[#c8b28d] bg-[#fbf7ee] px-4 py-3 text-xs leading-relaxed text-[#40362f]"
            >
              {galleryNotice}
            </div>
          )}

          {draftSavedNote && (
            <div
              role="status"
              className="mb-6 border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs text-[#334629]"
            >
              Progres sementara tersimpan di perangkat ini.
            </div>
          )}

          {/* STEP 1: DATA PASANGAN */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl text-[#28231f]">Data Kedua Mempelai</h1>
                <p className="mt-1.5 text-sm text-[#8e8175]">
                  Lengkapi nama lengkap, nama panggilan, serta nama kedua orang
                  tua untuk ditampilkan pada undangan.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
                  <p className="border-b border-[#e9e0d5] pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
                    Mempelai Wanita
                  </p>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={draft.brideFullName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brideFullName: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Sekar Ayu Kusumaningrum"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Panggilan
                    </label>
                    <input
                      type="text"
                      value={draft.brideNickname}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brideNickname: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Sekar"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Ayah
                    </label>
                    <input
                      type="text"
                      value={draft.brideFatherName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brideFatherName: e.target.value,
                        }))
                      }
                      placeholder="Nama ayah mempelai wanita"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Ibu
                    </label>
                    <input
                      type="text"
                      value={draft.brideMotherName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brideMotherName: e.target.value,
                        }))
                      }
                      placeholder="Nama ibu mempelai wanita"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
                  <p className="border-b border-[#e9e0d5] pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
                    Mempelai Pria
                  </p>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={draft.groomFullName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          groomFullName: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Arya Pratama Wijaya"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Panggilan
                    </label>
                    <input
                      type="text"
                      value={draft.groomNickname}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          groomNickname: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Arya"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Ayah
                    </label>
                    <input
                      type="text"
                      value={draft.groomFatherName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          groomFatherName: e.target.value,
                        }))
                      }
                      placeholder="Nama ayah mempelai pria"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                      Nama Ibu
                    </label>
                    <input
                      type="text"
                      value={draft.groomMotherName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          groomMotherName: e.target.value,
                        }))
                      }
                      placeholder="Nama ibu mempelai pria"
                      className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: RANGKAIAN ACARA */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl text-[#28231f]">Rangkaian Acara</h1>
                <p className="mt-1.5 text-sm text-[#8e8175]">
                  Isi jadwal Akad, Resepsi, dan aktifkan Ngunduh Mantu atau
                  acara lainnya bila ada.
                </p>
              </div>

              {(["akad", "resepsi", "ngunduh_mantu", "other"] as const).map(
                (type) => {
                  const ev = draft.events[type];
                  const isOptional =
                    type === "ngunduh_mantu" || type === "other";

                  return (
                    <div
                      key={type}
                      className="border border-[#e9e0d5] bg-[#f8f6f1] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e9e0d5] pb-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#40362f]">
                          {EVENT_TYPE_LABEL_MAP[type]}
                        </p>

                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#40362f]">
                          <input
                            type="checkbox"
                            checked={ev.enabled}
                            onChange={(e) =>
                              updateEventField(type, "enabled", e.target.checked)
                            }
                            className="h-4 w-4 accent-[#40362f]"
                          />
                          <span>
                            {isOptional
                              ? "Sertakan acara ini"
                              : "Tampilkan di undangan"}
                          </span>
                        </label>
                      </div>

                      {ev.enabled && (
                        <div className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Nama Acara
                            </label>
                            <input
                              type="text"
                              value={ev.event_name}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "event_name",
                                  e.target.value,
                                )
                              }
                              placeholder={EVENT_TYPE_LABEL_MAP[type]}
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Tanggal Acara *
                            </label>
                            <input
                              type="date"
                              value={ev.event_date}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "event_date",
                                  e.target.value,
                                )
                              }
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>

                          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                                Jam Mulai
                              </label>
                              <input
                                type="time"
                                value={ev.start_time}
                                onChange={(e) =>
                                  updateEventField(
                                    type,
                                    "start_time",
                                    e.target.value,
                                  )
                                }
                                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2.5 text-sm text-[#28231f]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                                Jam Selesai
                              </label>
                              <input
                                type="time"
                                value={ev.end_time}
                                onChange={(e) =>
                                  updateEventField(
                                    type,
                                    "end_time",
                                    e.target.value,
                                  )
                                }
                                className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2.5 text-sm text-[#28231f]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Zona Waktu
                            </label>
                            <select
                              value={ev.timezone}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "timezone",
                                  e.target.value,
                                )
                              }
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            >
                              {TIMEZONE_OPTIONS.map((tz) => (
                                <option key={tz.value} value={tz.value}>
                                  {tz.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Nama Tempat / Gedung
                            </label>
                            <input
                              type="text"
                              value={ev.venue_name}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "venue_name",
                                  e.target.value,
                                )
                              }
                              placeholder="Contoh: Pendopo Agung"
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Tautan Google Maps
                            </label>
                            <input
                              type="url"
                              value={ev.maps_url}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "maps_url",
                                  e.target.value,
                                )
                              }
                              placeholder="https://maps.google.com/..."
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Alamat Lengkap
                            </label>
                            <textarea
                              rows={2}
                              value={ev.full_address}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "full_address",
                                  e.target.value,
                                )
                              }
                              placeholder="Jalan, nomor gedung, kota/kabupaten..."
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                              Informasi Tambahan (Opsional)
                            </label>
                            <input
                              type="text"
                              value={ev.additional_info}
                              onChange={(e) =>
                                updateEventField(
                                  type,
                                  "additional_info",
                                  e.target.value,
                                )
                              }
                              placeholder="Contoh: Dress code putih/ivory"
                              className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                },
              )}
            </div>
          )}

          {/* STEP 3: CERITA & KONTEN UNDANGAN */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-3xl text-[#28231f]">
                  Cerita &amp; Konten Undangan
                </h1>
                <p className="mt-1.5 text-sm text-[#8e8175]">
                  Bagikan kisah cinta Anda serta kata sambutan pembuka, kutipan,
                  dan ucapan penutup.
                </p>
              </div>

              <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Cerita Pasangan (Love Story)
                  </label>
                  <textarea
                    rows={4}
                    value={draft.story}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, story: e.target.value }))
                    }
                    placeholder="Ceritakan awal pertemuan hingga momen lamaran..."
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Kata Pembuka (Opening Text)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.openingText}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, openingText: e.target.value }))
                    }
                    placeholder="Assalamu'alaikum Wr. Wb. / Dengan memohon rahmat Tuhan..."
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Kutipan / Ayat Pernikahan (Quote)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.quoteText}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, quoteText: e.target.value }))
                    }
                    placeholder="Kutipan romantis atau ayat pilihan Anda..."
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Ucapan Penutup (Closing Text)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.closingText}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, closingText: e.target.value }))
                    }
                    placeholder="Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir..."
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                  />
                </div>

                <div className="border-t border-[#e9e0d5] pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Hadiah Digital &amp; Alamat Kirim Kado (Opsional)
                  </p>
                  <p className="mt-1 text-xs text-[#8e8175]">
                    Kosongkan bagian yang tidak ingin ditampilkan pada undangan.
                  </p>

                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                        Nama Bank / E-Wallet
                      </label>
                      <input
                        type="text"
                        value={draft.giftBankName}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, giftBankName: e.target.value }))
                        }
                        placeholder="Contoh: Bank BCA / GoPay"
                        className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                        Nomor Rekening / E-Wallet
                      </label>
                      <input
                        type="text"
                        value={draft.giftAccountNumber}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            giftAccountNumber: e.target.value,
                          }))
                        }
                        placeholder="Contoh: 1234567890"
                        className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                        Atas Nama Rekening
                      </label>
                      <input
                        type="text"
                        value={draft.giftAccountHolder}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            giftAccountHolder: e.target.value,
                          }))
                        }
                        placeholder="Contoh: a.n. Nadira Putri"
                        className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                        Alamat Kirim Kado Fisik
                      </label>
                      <textarea
                        rows={2}
                        value={draft.giftAddress}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, giftAddress: e.target.value }))
                        }
                        placeholder="Alamat lengkap penerima kado"
                        className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                        Link Google Maps Alamat Kado
                      </label>
                      <input
                        type="url"
                        value={draft.giftMapsUrl}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, giftMapsUrl: e.target.value }))
                        }
                        placeholder="https://maps.google.com/..."
                        className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: GALERI FOTO */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-3xl text-[#28231f]">Galeri Foto</h1>
                  <p className="mt-1.5 text-sm text-[#8e8175]">
                    Unggah foto pre-wedding pilihan Anda (format JPEG, PNG, WebP ·
                    maks. 5 MB per foto · maks. {maxGalleryPhotos} foto). Foto
                    tersimpan aman di ruang privat.
                  </p>
                </div>
                <span className="border border-[#c8b28d]/70 bg-[#f8f6f1] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#40362f]">
                  {photos.length} / {maxGalleryPhotos} foto terunggah
                </span>
              </div>

              {photos.length >= maxGalleryPhotos && (
                <div className="border border-[#c8b28d] bg-[#fbf7ee] px-4 py-3 text-xs leading-relaxed text-[#40362f]">
                  Batas maksimal {maxGalleryPhotos} foto telah tercapai. Hapus
                  salah satu foto terlebih dahulu jika ingin mengunggah foto
                  baru.
                </div>
              )}

              <div className="grid min-w-0 gap-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:grid-cols-2 sm:p-5">
                <div className="min-w-0 sm:col-span-2">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Pilih File Gambar (Maks. 5 MB)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
                    onChange={handleFileChange}
                    className="mt-2 block w-full max-w-full min-w-0 overflow-hidden border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2.5 text-xs text-[#28231f] file:mr-3 file:border-0 file:bg-[#40362f] file:px-3 file:py-2 file:text-[10px] file:font-semibold file:uppercase file:tracking-[0.14em] file:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Caption (Opsional)
                  </label>
                  <input
                    type="text"
                    disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Keterangan singkat foto"
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Alt Text (Opsional)
                  </label>
                  <input
                    type="text"
                    disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
                    value={photoAltText}
                    onChange={(e) => setPhotoAltText(e.target.value)}
                    placeholder="Deskripsi foto"
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Taruh di Bagian Undangan
                  </label>
                  <select
                    disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
                    value={photoRole}
                    onChange={(e) => {
                      const next = e.target.value as PhotoRole;
                      setPhotoRole(next);
                      if (next === "hero") setPhotoIsCover(true);
                    }}
                    className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] disabled:opacity-50"
                  >
                    {PHOTO_ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#40362f]">
                    <input
                      type="checkbox"
                      disabled={uploadingPhoto || photos.length >= maxGalleryPhotos}
                      checked={photoIsCover}
                      onChange={(e) => setPhotoIsCover(e.target.checked)}
                      className="h-4 w-4 accent-[#40362f]"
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
                    onClick={() => void handleUploadPhoto()}
                    className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploadingPhoto ? "Mengunggah..." : "Unggah Foto"}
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
                              src={photo.signedUrl}
                              alt={
                                photo.alt_text ?? photo.caption ?? "Foto galeri"
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-[#8e8175]">
                              Pratinjau tidak tersedia
                            </div>
                          )}
                          <span className="absolute left-2.5 top-2.5 bg-[#28231f]/85 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#f8f6f1]">
                            {PHOTO_ROLE_LABEL_MAP[currentRole]}
                          </span>
                        </div>
                        <div className="space-y-2 p-3 text-xs">
                          <select
                            aria-label="Taruh di bagian"
                            disabled={updatingRolePhotoId === photo.id}
                            value={currentRole}
                            onChange={(e) =>
                              void handleChangePhotoRole(
                                photo.id,
                                e.target.value as PhotoRole,
                              )
                            }
                            className="w-full border border-[#40362f]/20 bg-white px-2 py-1.5 text-xs text-[#28231f]"
                          >
                            {PHOTO_ROLE_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="truncate text-[#40362f]">
                              {photo.caption ?? "Foto galeri"}
                            </span>
                            <button
                              type="button"
                              disabled={deletingPhotoId === photo.id}
                              onClick={() => void handleDeletePhoto(photo.id)}
                              className="shrink-0 cursor-pointer text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b2d24] underline"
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
                <p className="text-center text-xs text-[#8e8175]">
                  Belum ada foto yang diunggah (Anda tetap bisa melanjutkan atau
                  mengirimkan foto nanti melalui WhatsApp).
                </p>
              )}
            </div>
          )}

          {/* STEP 5: KONFIRMASI & KIRIM */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl text-[#28231f]">
                  Periksa &amp; Kirim Data
                </h1>
                <p className="mt-1.5 text-sm text-[#8e8175]">
                  Pastikan seluruh informasi sudah benar. Setelah dikirim,
                  tautan ini akan ditandai selesai digunakan.
                </p>
              </div>

              <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-5 text-sm">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Mempelai
                  </p>
                  <p className="mt-1 font-medium text-[#28231f]">
                    {draft.brideFullName} ({draft.brideNickname || "—"}) &amp;{" "}
                    {draft.groomFullName} ({draft.groomNickname || "—"})
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Rangkaian Acara ({enabledEvents.length})
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#40362f]">
                    {enabledEvents.map((ev) => (
                      <li key={ev.event_type}>
                        <strong>
                          {ev.event_name ||
                            EVENT_TYPE_LABEL_MAP[ev.event_type]}
                        </strong>{" "}
                        — {formatEventDateLabel(ev.event_date)}{" "}
                        {ev.venue_name ? `· ${ev.venue_name}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    Galeri Terunggah
                  </p>
                  <p className="mt-1 text-xs text-[#40362f]">
                    {photos.length} foto tersimpan
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 border border-[#c8b28d] bg-[#f8f6f1] p-4 text-xs leading-relaxed text-[#40362f]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#40362f]"
                />
                <span>
                  Saya memastikan seluruh data pasangan, acara, dan konten di
                  atas sudah benar serta siap diproses oleh tim{" "}
                  <strong>Temu Janji Studio</strong>.
                </span>
              </label>
            </div>
          )}

          {/* Footer Navigation Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e0d5] pt-6">
            <div className="flex items-center gap-3">
              {step > 1 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePrevStep}
                  className="button button-outline cursor-pointer"
                >
                  ← Sebelumnya
                </button>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => saveDraftLocally(true)}
                className="cursor-pointer border border-transparent px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175] underline underline-offset-4 hover:text-[#40362f]"
              >
                Simpan Draft Lokal
              </button>
            </div>

            {step < STEPS.length ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="button button-dark cursor-pointer"
              >
                Lanjutkan →
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !confirmed}
                onClick={() => void handleFinalSubmit()}
                className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Mengirim Data..." : "Kirim Data Undangan"}
              </button>
            )}
          </div>
        </main>

        {expiresAt && (
          <p className="mt-6 text-center text-[11px] text-[#8e8175]">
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
