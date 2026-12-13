import { useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";

interface AdminProtectedRouteProps {
  children: ReactNode;
}

export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const {
    isLoading,
    user,
    isAdmin,
    verificationStatus,
    verificationError,
    signOut,
    retryVerification,
  } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [actionBusy, setActionBusy] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 text-[#40362f]">
        <div className="w-full max-w-sm border border-[#e9e0d5] bg-[#f1ede5]/70 px-8 py-10 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
            Studio Management
          </p>
          <p className="mt-3 font-['Italiana',serif] text-3xl text-[#28231f]">
            temu janji.
          </p>
          <div className="mx-auto mt-6 h-px w-12 bg-[#c8b28d]" />
          <p className="mt-5 text-xs tracking-wide text-[#8e8175]">
            Memeriksa sesi dan izin akses Studio...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/studio/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (verificationStatus === "error") {
    const handleRetry = async () => {
      setActionBusy(true);
      try {
        await retryVerification();
      } finally {
        setActionBusy(false);
      }
    };

    const handleLogout = async () => {
      setActionBusy(true);
      try {
        await signOut();
        navigate("/studio/login", { replace: true });
      } finally {
        setActionBusy(false);
      }
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-12 text-[#40362f]">
        <div className="w-full max-w-md border border-[#c8b28d]/60 bg-[#f1ede5] p-8 sm:p-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Verifikasi Terkendala
          </p>
          <h1 className="mt-3 text-3xl text-[#28231f]">
            Akses Belum Dapat Dipastikan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#40362f]/85">
            {verificationError ??
              "Kami belum berhasil memverifikasi izin admin akun Anda. Demi keamanan, akses Studio ditahan sementara."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void handleRetry()}
              className="button button-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionBusy ? "Memeriksa..." : "Coba Lagi"}
            </button>
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void handleLogout()}
              className="button button-outline disabled:cursor-not-allowed disabled:opacity-60"
            >
              Keluar
            </button>
          </div>
          <Link
            to="/"
            className="mt-6 inline-block text-xs tracking-wider text-[#8e8175] underline underline-offset-4 hover:text-[#40362f]"
          >
            Kembali ke halaman utama
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const handleSwitchAccount = async () => {
      setActionBusy(true);
      try {
        await signOut();
        navigate("/studio/login", { replace: true });
      } finally {
        setActionBusy(false);
      }
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-12 text-[#40362f]">
        <div className="w-full max-w-md border border-[#c8b28d]/60 bg-[#f1ede5] p-8 sm:p-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Akses Terbatas
          </p>
          <h1 className="mt-3 text-3xl text-[#28231f]">Izin Studio Ditolak</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#40362f]/85">
            Akun yang sedang aktif tidak terdaftar sebagai pengelola Temu Janji
            Studio.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void handleSwitchAccount()}
              className="button button-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionBusy ? "Memproses..." : "Keluar & Ganti Akun"}
            </button>
            <Link to="/" className="button button-outline">
              Ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
