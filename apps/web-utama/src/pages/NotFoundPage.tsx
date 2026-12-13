import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f6f1] px-6 py-12 text-center text-[#40362f]">
      <div className="w-full max-w-md border border-[#e9e0d5] bg-[#f1ede5]/70 px-7 py-11 sm:px-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8e8175]">
          temu janji. · 404
        </p>
        <h1 className="mt-4 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
          Halaman Tidak Ditemukan
        </h1>
        <div className="mx-auto mt-6 h-px w-12 bg-[#c8b28d]" />
        <p className="mt-5 text-sm leading-relaxed text-[#8e8175]">
          Tautan yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <Link to="/" className="button button-dark mt-8">
          Kembali ke Halaman Utama
        </Link>
      </div>
    </div>
  );
}
