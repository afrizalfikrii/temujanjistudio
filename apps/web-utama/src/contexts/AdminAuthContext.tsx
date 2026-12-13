import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export type AdminVerificationStatus =
  | "idle"
  | "verifying"
  | "verified"
  | "not_admin"
  | "error";

export interface AdminProfile {
  user_id: string;
  displayName: string | null;
  email: string | null;
}

export interface AdminSignInResult {
  ok: boolean;
  errorType?:
    | "invalid_credentials"
    | "not_admin"
    | "verification_failed"
    | "network";
  message?: string;
}

interface AdminAuthContextValue {
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  verificationStatus: AdminVerificationStatus;
  verificationError: string | null;
  signIn: (email: string, password: string) => Promise<AdminSignInResult>;
  signOut: () => Promise<void>;
  retryVerification: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function pickNonEmptyString(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function buildAdminProfile(row: Record<string, unknown>, user: User): AdminProfile {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const displayName =
    pickNonEmptyString(row.full_name) ??
    pickNonEmptyString(row.name) ??
    pickNonEmptyString(row.display_name) ??
    pickNonEmptyString(metadata?.full_name) ??
    pickNonEmptyString(metadata?.name) ??
    pickNonEmptyString(user.email);

  return {
    user_id: user.id,
    displayName,
    email: pickNonEmptyString(user.email),
  };
}

async function queryAdminProfile(user: User): Promise<{
  status: "verified" | "not_admin" | "error";
  profile: AdminProfile | null;
  errorMessage: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from("admin_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      return {
        status: "error",
        profile: null,
        errorMessage:
          "Verifikasi hak akses admin belum berhasil. Silakan coba lagi beberapa saat lagi.",
      };
    }

    if (!data || typeof data !== "object") {
      return {
        status: "not_admin",
        profile: null,
        errorMessage: "Akun ini tidak terdaftar sebagai admin Temu Janji Studio.",
      };
    }

    return {
      status: "verified",
      profile: buildAdminProfile(data as Record<string, unknown>, user),
      errorMessage: null,
    };
  } catch {
    return {
      status: "error",
      profile: null,
      errorMessage:
        "Koneksi ke server verifikasi gagal. Periksa jaringan Anda lalu coba lagi.",
    };
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [sessionInitialized, setSessionInitialized] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [verificationStatus, setVerificationStatus] =
    useState<AdminVerificationStatus>("idle");
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const verifySeqRef = useRef(0);
  const verifiedUserIdRef = useRef<string | null>(null);

  const runVerificationForUser = useCallback(async (targetUser: User) => {
    const requestSeq = ++verifySeqRef.current;
    setVerificationStatus("verifying");
    setVerificationError(null);

    const result = await queryAdminProfile(targetUser);
    if (requestSeq !== verifySeqRef.current) {
      return;
    }

    if (result.status === "verified" && result.profile) {
      verifiedUserIdRef.current = targetUser.id;
      setAdminProfile(result.profile);
      setVerificationStatus("verified");
      setVerificationError(null);
      return;
    }

    verifiedUserIdRef.current = null;
    setAdminProfile(null);
    setVerificationStatus(result.status);
    setVerificationError(result.errorMessage);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;

        if (error) {
          setSession(null);
          verifiedUserIdRef.current = null;
          setAdminProfile(null);
          setVerificationStatus("idle");
          setVerificationError(null);
        } else {
          setSession(data.session ?? null);
        }
      } catch {
        if (!active) return;
        setSession(null);
      } finally {
        if (active) {
          setSessionInitialized(true);
        }
      }
    }

    void loadInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      // Hanya update state secara sinkron di callback onAuthStateChange untuk menghindari deadlock auth lock.
      if (event === "SIGNED_OUT" || !nextSession?.user) {
        verifySeqRef.current += 1;
        verifiedUserIdRef.current = null;
        setSession(null);
        setAdminProfile(null);
        setVerificationStatus("idle");
        setVerificationError(null);
        setSessionInitialized(true);
        return;
      }

      if (verifiedUserIdRef.current !== nextSession.user.id) {
        verifiedUserIdRef.current = null;
        setAdminProfile(null);
        setVerificationStatus("idle");
        setVerificationError(null);
      }

      setSession(nextSession);
      setSessionInitialized(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!sessionInitialized) return;

    const currentUser = session?.user ?? null;
    if (!currentUser) {
      verifiedUserIdRef.current = null;
      setAdminProfile(null);
      setVerificationStatus("idle");
      setVerificationError(null);
      return;
    }

    if (verifiedUserIdRef.current === currentUser.id) {
      return;
    }

    void runVerificationForUser(currentUser);
  }, [sessionInitialized, session?.user, runVerificationForUser]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AdminSignInResult> => {
      const normalizedEmail = email.trim();
      verifySeqRef.current += 1;
      verifiedUserIdRef.current = null;

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) {
          const isNetworkOrServer =
            error.status === 0 ||
            (typeof error.status === "number" && error.status >= 500) ||
            error.message.toLowerCase().includes("fetch");

          if (isNetworkOrServer) {
            return {
              ok: false,
              errorType: "network",
              message:
                "Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet Anda lalu coba lagi.",
            };
          }

          return {
            ok: false,
            errorType: "invalid_credentials",
            message: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
          };
        }

        if (!data.user || !data.session) {
          return {
            ok: false,
            errorType: "invalid_credentials",
            message: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
          };
        }

        const verification = await queryAdminProfile(data.user);

        if (verification.status === "verified" && verification.profile) {
          verifiedUserIdRef.current = data.user.id;
          setSession(data.session);
          setAdminProfile(verification.profile);
          setVerificationStatus("verified");
          setVerificationError(null);
          return { ok: true };
        }

        // Tolak akses non-admin atau jika verifikasi admin gagal dengan mengakhiri sesi Auth.
        await supabase.auth.signOut();
        verifiedUserIdRef.current = null;
        setSession(null);
        setAdminProfile(null);
        setVerificationStatus("idle");
        setVerificationError(null);

        if (verification.status === "not_admin") {
          return {
            ok: false,
            errorType: "not_admin",
            message: "Akun ini tidak memiliki izin akses Studio.",
          };
        }

        return {
          ok: false,
          errorType: "verification_failed",
          message:
            verification.errorMessage ??
            "Verifikasi akses admin belum berhasil. Silakan coba kembali.",
        };
      } catch {
        return {
          ok: false,
          errorType: "network",
          message:
            "Terjadi gangguan koneksi saat masuk. Silakan coba beberapa saat lagi.",
        };
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    verifySeqRef.current += 1;
    verifiedUserIdRef.current = null;
    try {
      await supabase.auth.signOut();
    } finally {
      setSession(null);
      setAdminProfile(null);
      setVerificationStatus("idle");
      setVerificationError(null);
    }
  }, []);

  const retryVerification = useCallback(async () => {
    if (!session?.user) return;
    verifiedUserIdRef.current = null;
    await runVerificationForUser(session.user);
  }, [session?.user, runVerificationForUser]);

  const user = session?.user ?? null;
  const isAdmin = Boolean(user && adminProfile && verificationStatus === "verified");
  const isLoading =
    !sessionInitialized ||
    (Boolean(user) &&
      (verificationStatus === "idle" || verificationStatus === "verifying"));

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      isLoading,
      session,
      user,
      adminProfile,
      isAdmin,
      verificationStatus,
      verificationError,
      signIn,
      signOut,
      retryVerification,
    }),
    [
      isLoading,
      session,
      user,
      adminProfile,
      isAdmin,
      verificationStatus,
      verificationError,
      signIn,
      signOut,
      retryVerification,
    ],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }
  return ctx;
}
