import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { OrderStatusBadge } from "../components/admin/OrderStatusBadge";
import { StudioLayout } from "../components/admin/StudioLayout";
import { listOrders } from "../lib/orders";
import {
  ORDER_STATUS_OPTIONS,
  TEMPLATE_LABEL_MAP,
  TEMPLATE_OPTIONS,
  formatOrderDate,
  normalizeWhatsapp,
  type OrderRecord,
  type OrderStatus,
  type TemplateSlug,
} from "../types/order";

const PAGE_SIZE = 10;

export function AdminCustomersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | "all">(
    "all",
  );
  const [templateFilter, setTemplateFilter] = useState<TemplateSlug | "all">(
    "all",
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setFetchError(null);

    try {
      const result = await listOrders({
        search: debouncedSearch,
        orderStatus: orderStatusFilter,
        paymentStatus: "all",
        templateSlug: templateFilter,
        page,
        pageSize: PAGE_SIZE,
      });
      setOrders(result.orders);
      setTotalCount(result.totalCount);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar pelanggan. Silakan coba kembali.",
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, orderStatusFilter, templateFilter, page]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasActiveFilters =
    debouncedSearch.length > 0 ||
    orderStatusFilter !== "all" ||
    templateFilter !== "all";

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setOrderStatusFilter("all");
    setTemplateFilter("all");
    setPage(1);
  };

  const startItem = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(totalCount, page * PAGE_SIZE);

  return (
    <StudioLayout headerLabel="Customers & Invitation Data">
      <div className="flex flex-col justify-between gap-5 border-b border-[#e9e0d5] pb-7 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/studio"
            className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175] transition hover:text-[#40362f]"
          >
            ← Kembali ke Overview
          </Link>
          <h1 className="mt-3 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
            Daftar Pelanggan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8e8175]">
            Kelola data pasangan pengantin, rangkaian acara, konten undangan,
            dan galeri foto berdasarkan pesanan yang masuk.
          </p>
        </div>

        <Link to="/studio/orders" className="button button-outline shrink-0">
          Lihat Modul Orders →
        </Link>
      </div>

      {/* Search & Filters */}
      <section
        aria-label="Filter dan Pencarian Pelanggan"
        className="mt-7 grid gap-4 border border-[#e9e0d5] bg-[#f1ede5]/55 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      >
        <div>
          <label
            htmlFor="customers-search"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Cari Nama / Nomor Pesanan
          </label>
          <input
            id="customers-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama pelanggan atau kode TJ-..."
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 focus:border-[#40362f] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="customers-filter-template"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Tema Undangan
          </label>
          <select
            id="customers-filter-template"
            value={templateFilter}
            onChange={(e) => {
              setTemplateFilter(e.target.value as TemplateSlug | "all");
              setPage(1);
            }}
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          >
            <option value="all">Semua Tema</option>
            {TEMPLATE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} — {option.subtitle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="customers-filter-status"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Status Pesanan
          </label>
          <select
            id="customers-filter-status"
            value={orderStatusFilter}
            onChange={(e) => {
              setOrderStatusFilter(e.target.value as OrderStatus | "all");
              setPage(1);
            }}
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            {ORDER_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center border border-[#40362f]/25 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Reset Filter
          </button>
        </div>
      </section>

      {/* Content */}
      <section className="mt-6">
        {loading ? (
          <div className="border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
            <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
              Memuat Data Pelanggan...
            </p>
            <p className="mt-2 text-xs text-[#8e8175]">
              Sedang mengambil daftar pelanggan dari pesanan aktif.
            </p>
          </div>
        ) : fetchError ? (
          <div
            role="alert"
            className="border border-[#9c4f44]/35 bg-[#f9ecea] px-6 py-10 text-center text-[#6b2d24]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Gagal Memuat Data
            </p>
            <p className="mt-2 text-sm">{fetchError}</p>
            <button
              type="button"
              onClick={() => void loadCustomers()}
              className="button button-dark mt-5 cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
            <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
              {hasActiveFilters
                ? "Tidak Ada Pelanggan yang Cocok"
                : "Belum Ada Data Pelanggan"}
            </p>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#8e8175]">
              {hasActiveFilters
                ? "Ubah kata kunci atau reset filter untuk melihat pelanggan lainnya."
                : "Pelanggan otomatis muncul di sini setelah pesanan dibuat melalui modul Orders."}
            </p>
            <div className="mt-6 flex justify-center">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="button button-outline cursor-pointer"
                >
                  Reset Filter
                </button>
              ) : (
                <Link to="/studio/orders" className="button button-dark">
                  Buat Pesanan di Orders
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto border border-[#e9e0d5] bg-[#f8f6f1] lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#e9e0d5] bg-[#f1ede5]/80 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]">
                    <th className="px-4 py-3.5">Pelanggan</th>
                    <th className="px-4 py-3.5">WhatsApp</th>
                    <th className="px-4 py-3.5">No. Pesanan</th>
                    <th className="px-4 py-3.5">Tema</th>
                    <th className="px-4 py-3.5">Status Pesanan</th>
                    <th className="px-4 py-3.5">Tanggal Pesanan</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9e0d5] text-sm">
                  {orders.map((order) => {
                    const wa = normalizeWhatsapp(order.customer_whatsapp);
                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-[#f1ede5]/45"
                      >
                        <td className="px-4 py-4 font-medium text-[#28231f]">
                          {order.customer_name}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#40362f]/85">
                          <span>{order.customer_whatsapp}</span>
                          {wa && (
                            <a
                              href={`https://wa.me/${wa}`}
                              target="_blank"
                              rel="noreferrer"
                              className="ml-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8e8175] underline underline-offset-4 hover:text-[#28231f]"
                            >
                              WA ↗
                            </a>
                          )}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-[#28231f]">
                          {order.order_code ?? "—"}
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#40362f]">
                          {TEMPLATE_LABEL_MAP[order.template_slug]}
                        </td>
                        <td className="px-4 py-4">
                          <OrderStatusBadge status={order.order_status} />
                        </td>
                        <td className="px-4 py-4 text-xs text-[#8e8175] whitespace-nowrap">
                          {formatOrderDate(order.created_at)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Link
                            to={`/studio/customers/${order.id}`}
                            className="inline-flex items-center border border-[#40362f] bg-[#40362f] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f8f6f1] transition hover:bg-[#28231f]"
                          >
                            Kelola Data
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-4 lg:hidden">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#e9e0d5] pb-3">
                    <div>
                      <p className="font-mono text-xs text-[#8e8175]">
                        {order.order_code ?? "Tanpa Kode"}
                      </p>
                      <h2 className="mt-1 text-2xl text-[#28231f]">
                        {order.customer_name}
                      </h2>
                    </div>
                    <span className="border border-[#c8b28d] bg-[#f8f6f1] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#40362f]">
                      {TEMPLATE_LABEL_MAP[order.template_slug]}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-1.5 text-xs text-[#40362f]/85">
                    <p>
                      <span className="text-[#8e8175]">WhatsApp:</span>{" "}
                      {order.customer_whatsapp}
                    </p>
                    <p>
                      <span className="text-[#8e8175]">Tanggal:</span>{" "}
                      {formatOrderDate(order.created_at)}
                    </p>
                  </div>

                  <div className="mt-4">
                    <OrderStatusBadge status={order.order_status} />
                  </div>

                  <div className="mt-5 border-t border-[#e9e0d5] pt-4">
                    <Link
                      to={`/studio/customers/${order.id}`}
                      className="button button-dark w-full text-center"
                    >
                      Kelola Data Mempelai
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-[#e9e0d5] pt-5 text-xs text-[#8e8175] sm:flex-row">
              <p>
                Menampilkan {startItem}–{endItem} dari {totalCount} pelanggan
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="cursor-pointer border border-[#40362f]/25 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Sebelumnya
                </button>
                <span className="px-2 text-[11px] font-medium text-[#28231f]">
                  Hal {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  className="cursor-pointer border border-[#40362f]/25 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </StudioLayout>
  );
}
