import { Link } from "react-router-dom";
import { StudioLayout } from "../components/admin/StudioLayout";

interface StatPlaceholderCard {
  label: string;
  value: string;
  badge: string;
}

const STAT_CARDS: StatPlaceholderCard[] = [
  { label: "Total Orders", value: "—", badge: "Coming Soon" },
  { label: "Active Invitations", value: "—", badge: "Coming Soon" },
  { label: "Pending Payments", value: "—", badge: "Coming Soon" },
  { label: "New Customers", value: "—", badge: "Coming Soon" },
];

export function AdminDashboardPage() {
  return (
    <StudioLayout headerLabel="Overview Workspace">
      <div className="border-b border-[#e9e0d5] pb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
          Temu Janji Studio · Overview
        </p>
        <h1 className="mt-3 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
          Good Day, Studio!
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8e8175]">
          Selamat datang di ruang pengelolaan Temu Janji Studio.
        </p>
      </div>

      <section
        aria-label="Ringkasan Studio"
        className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {STAT_CARDS.map((card) => (
          <article
            key={card.label}
            className="flex flex-col justify-between border border-[#e9e0d5] bg-[#f1ede5]/65 p-6"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
              {card.label}
            </p>
            <p className="mt-5 font-['Italiana',serif] text-4xl text-[#28231f]">
              {card.value}
            </p>
            <p className="mt-4 inline-block w-fit border border-[#c8b28d]/60 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
              {card.badge}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 flex flex-col justify-between gap-6 border border-[#c8b28d]/55 bg-[#f1ede5]/50 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
            Workspace Status
          </p>
          <p className="mt-2 font-['Italiana',serif] text-2xl text-[#28231f]">
            Your studio workspace is ready.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#40362f]/80">
            Sesi admin Anda telah terverifikasi. Modul pengelolaan pesanan sudah
            aktif untuk mencatat dan memantau order pelanggan.
          </p>
        </div>

        <Link to="/studio/orders" className="button button-dark shrink-0">
          Kelola Orders
        </Link>
      </section>
    </StudioLayout>
  );
}
