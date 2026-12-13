import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../contexts/AdminAuthContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.89 1 12c.73-2.06 1.98-3.9 3.6-5.34" />
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.05 11.05 0 0 1-2.16 3.59" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <path d="m1 1 22 22" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function AdminLoginPage() {
  const { isLoading, user, isAdmin, signIn } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isLoading && user && isAdmin) {
    return <Navigate to="/studio" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Silakan masukkan alamat email Anda.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage("Format email tidak valid. Periksa kembali penulisan email.");
      return;
    }

    if (!password) {
      setErrorMessage("Silakan masukkan kata sandi Anda.");
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);

    try {
      const result = await signIn(trimmedEmail, password);
      if (result.ok) {
        navigate("/studio", { replace: true });
        return;
      }

      setErrorMessage(
        result.message ?? "Proses masuk belum berhasil. Silakan coba kembali.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f8f6f1] px-5 py-8 text-[#40362f] sm:px-8 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#40362f] transition hover:opacity-75"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#40362f] font-['Italiana',serif] text-xs">
            TJ
          </span>
          <span>Temu Janji Studio</span>
        </Link>

        <Link
          to="/"
          className="text-[11px] uppercase tracking-[0.16em] text-[#8e8175] transition hover:text-[#40362f]"
        >
          Beranda Publik
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-[440px]">
        <div className="border border-[#c8b28d]/55 bg-[#f1ede5]/75 px-6 py-9 shadow-[0_24px_60px_rgba(40,35,31,0.06)] sm:px-10 sm:py-11">
          <div className="text-center">
            <p className="font-['Italiana',serif] text-3xl tracking-tight text-[#28231f]">
              temu janji.
            </p>
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8e8175]">
              Studio Management
            </p>
            <div className="mx-auto mt-6 h-px w-12 bg-[#c8b28d]" />
          </div>

          <div className="mt-7 text-center">
            <h1 className="text-4xl tracking-tight text-[#28231f]">
              Welcome Back
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#8e8175]">
              Masuk untuk mengelola pesanan dan undangan Temu Janji Studio.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-8 space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="border border-[#9c4f44]/35 bg-[#9c4f44]/8 px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
              >
                {errorMessage}
              </div>
            )}

            <div>
              <label
                htmlFor="studio-email"
                className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
              >
                Email
              </label>
              <input
                id="studio-email"
                name="email"
                type="email"
                autoComplete="email"
                disabled={submitting || isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@studio.com"
                className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 transition focus:border-[#40362f] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="studio-password"
                className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="studio-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={submitting || isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full border border-[#40362f]/20 bg-[#f8f6f1] py-3 pl-4 pr-12 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 transition focus:border-[#40362f] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={submitting || isLoading}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#8e8175] transition hover:text-[#40362f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isLoading}
              className="button button-dark mt-2 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Memproses..." : "Masuk ke Studio"}
            </button>
          </form>
        </div>
      </main>

      <div className="mx-auto w-full max-w-5xl text-center text-[11px] tracking-[0.14em] text-[#8e8175]">
        Every Love Has a Story to Tell.
      </div>
    </div>
  );
}
