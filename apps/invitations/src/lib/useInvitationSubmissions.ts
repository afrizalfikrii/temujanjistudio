import { useState } from "react";

export interface RsvpSubmitPayload {
  guestName: string;
  attendance: "attending" | "not_attending";
  guestCount: number;
}

export interface WishSubmitPayload {
  guestName: string;
  message: string;
}

export interface InvitationSubmitCallbacks {
  onSubmitRsvp?: (payload: RsvpSubmitPayload) => Promise<void>;
  onSubmitWish?: (payload: WishSubmitPayload) => Promise<{ message: string } | void>;
}

/**
 * State & runner bersama untuk pengiriman RSVP dan Ucapan di seluruh tema undangan.
 * Jika callback tidak diberikan (mode demo), berjalan sebagai simulasi lokal.
 */
export function useInvitationSubmissions(callbacks: InvitationSubmitCallbacks) {
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [wishSubmitting, setWishSubmitting] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const [wishNotice, setWishNotice] = useState<string | null>(null);

  const runRsvp = async (
    payload: RsvpSubmitPayload,
    onSuccess: () => void,
  ): Promise<void> => {
    if (rsvpSubmitting) return;
    if (!callbacks.onSubmitRsvp) {
      onSuccess();
      return;
    }

    setRsvpError(null);
    setRsvpSubmitting(true);
    try {
      await callbacks.onSubmitRsvp(payload);
      onSuccess();
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim konfirmasi kehadiran.",
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const runWish = async (
    payload: WishSubmitPayload,
    onSuccess: () => void,
  ): Promise<void> => {
    if (wishSubmitting) return;
    if (!callbacks.onSubmitWish) {
      onSuccess();
      return;
    }

    setWishError(null);
    setWishNotice(null);
    setWishSubmitting(true);
    try {
      const res = await callbacks.onSubmitWish(payload);
      onSuccess();
      setWishNotice(res?.message ?? "Terima kasih, ucapan Anda telah dikirim.");
    } catch (err) {
      setWishError(
        err instanceof Error ? err.message : "Gagal mengirim ucapan.",
      );
    } finally {
      setWishSubmitting(false);
    }
  };

  return {
    rsvpSubmitting,
    rsvpError,
    wishSubmitting,
    wishError,
    wishNotice,
    runRsvp,
    runWish,
  };
}
