import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { StudioLayout } from "../components/admin/StudioLayout";
import { listOrders } from "../lib/orders";
import type { OrderRecord } from "../types/order";

interface StatCard {
  label: string;
  value: string;
  badge: string;
  to: string;
}

export function AdminDashboardPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listOrders({
      search: "",
      orderStatus: "all",
      paymentStatus: "all",
      page: 1,
      pageSize: 500,
    })
      .then((result) => {
        if (!cancelled) {
          setOrders(result.orders);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat ringkasan statistik pesanan.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const totalOrders = orders.length;
  const activeInvitations = orders.filter(
    (order) => order.order_status === "published",
  ).length;
  const pendingPayments = orders.filter(
    (order) =>
      order.payment_status === "unpaid" && order.order_status !== "cancelled",
  ).length;
  const newCustomers = orders.filter(
    (order) => order.order_status === "new",
  ).length;

  const statCards: StatCard[] = [
    {
      label: "Total Orders",
      value: loading ? "..." : String(totalOrders),
      badge: "Semua Pesanan",
      to: "/studio/orders",
    },
    {
      label: "Active Invitations",
      value: loading ? "..." : String(activeInvitations),
      badge: "Terbit Live",
      to: "/studio/orders",
    },
    {
      label: "Pending Payments",
      value: loading ? "..." : String(pendingPayments),
      badge: "Belum Lunas",
      to: "/studio/orders",
    },
    {
      label: "New Customers",
      value: loading ? "..." : String(newCustomers),
      badge: "Perlu Diproses",
      to: "/studio/orders",
    },
  ];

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
          Ringkasan langsung pesanan, undangan aktif, dan status pembayaran
          Temu Janji Studio.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
        >
          {error}
        </div>
      )}

      <section
        aria-label="Ringkasan Studio"
        className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="flex flex-col justify-between border border-[#e9e0d5] bg-[#f1ede5]/65 p-6 transition hover:border-[#c8b28d]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
              {card.label}
            </p>
            <p className="mt-5 font-['Italiana',serif] text-4xl text-[#28231f]">
              {card.value}
            </p>
            <p className="mt-4 inline-block w-fit border border-[#c8b28d]/60 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
              {card.badge}
            </p>
          </Link>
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
            Seluruh modul pengelolaan pesanan, data mempelai, galeri foto,
            RSVP, ucapan tamu, tema, dan pengaturan studio sudah aktif.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/studio/orders" className="button button-dark shrink-0">
            Kelola Orders
          </Link>
          <Link to="/studio/customers" className="button button-outline shrink-0">
            Data Pelanggan
          </Link>
        </div>
      </section>
    </StudioLayout>
  );
}
