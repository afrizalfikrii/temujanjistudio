import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "../components/admin/OrderStatusBadge";
import { StudioLayout } from "../components/admin/StudioLayout";
import { createOrder, listOrders } from "../lib/orders";
import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  TEMPLATE_LABEL_MAP,
  TEMPLATE_OPTIONS,
  formatOrderDate,
  isValidOrderStatus,
  isValidPaymentStatus,
  isValidTemplateSlug,
  validateWhatsappInput,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
  type TemplateSlug,
} from "../types/order";

const PAGE_SIZE = 10;

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | "all">(
    "all",
  );
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    PaymentStatus | "all"
  >("all");
  const [page, setPage] = useState(1);

  // State form tambah pesanan
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [templateSlug, setTemplateSlug] = useState<TemplateSlug>("classique");
  const [initialOrderStatus, setInitialOrderStatus] =
    useState<OrderStatus>("new");
  const [initialPaymentStatus, setInitialPaymentStatus] =
    useState<PaymentStatus>("unpaid");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<{
    message: string;
    orderId: string;
    orderCode: string | null;
  } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setFetchError(null);

    try {
      const result = await listOrders({
        search: debouncedSearch,
        orderStatus: orderStatusFilter,
        paymentStatus: paymentStatusFilter,
        page,
        pageSize: PAGE_SIZE,
      });
      setOrders(result.orders);
      setTotalCount(result.totalCount);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar pesanan. Silakan coba kembali.";
      setFetchError(message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, orderStatusFilter, paymentStatusFilter, page]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasActiveFilters =
    debouncedSearch.length > 0 ||
    orderStatusFilter !== "all" ||
    paymentStatusFilter !== "all";

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setOrderStatusFilter("all");
    setPaymentStatusFilter("all");
    setPage(1);
  };

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    setSuccessNotice(null);

    const trimmedName = customerName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setFormError("Nama pelanggan wajib diisi (2 hingga 120 karakter).");
      return;
    }

    const whatsappCheck = validateWhatsappInput(customerWhatsapp);
    if (!whatsappCheck.valid) {
      setFormError(whatsappCheck.message ?? "Nomor WhatsApp tidak valid.");
      return;
    }

    if (!isValidTemplateSlug(templateSlug)) {
      setFormError("Tema undangan tidak valid.");
      return;
    }

    if (!isValidOrderStatus(initialOrderStatus)) {
      setFormError("Status awal pesanan tidak valid.");
      return;
    }

    if (initialOrderStatus === "published") {
      setFormError(
        "Pesanan baru tidak dapat dibuat langsung dengan status Sudah Terbit.",
      );
      return;
    }

    if (!isValidPaymentStatus(initialPaymentStatus)) {
      setFormError("Status pembayaran tidak valid.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
        customer_name: trimmedName,
        customer_whatsapp: whatsappCheck.normalized,
        template_slug: templateSlug,
        order_status: initialOrderStatus,
        payment_status: initialPaymentStatus,
      });

      setCustomerName("");
      setCustomerWhatsapp("");
      setTemplateSlug("classique");
      setInitialOrderStatus("new");
      setInitialPaymentStatus("unpaid");
      setShowCreateForm(false);

      setSuccessNotice({
        message: `Pesanan ${created.order_code ?? ""} atas nama ${created.customer_name} berhasil disimpan.`,
        orderId: created.id,
        orderCode: created.order_code,
      });

      if (page !== 1) {
        setPage(1);
      } else {
        await loadOrders();
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pesanan baru. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startItem = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(totalCount, page * PAGE_SIZE);

  return (
    <StudioLayout headerLabel="Orders Management">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#e9e0d5] pb-7 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/studio"
            className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175] transition hover:text-[#40362f]"
          >
            ← Kembali ke Overview
          </Link>
          <h1 className="mt-3 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
            Daftar Pesanan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8e8175]">
            Kelola seluruh pesanan undangan digital, status pengerjaan, dan
            konfirmasi pembayaran pelanggan Temu Janji Studio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreateForm((prev) => !prev);
            setFormError(null);
          }}
          className="button button-dark shrink-0 cursor-pointer"
        >
          {showCreateForm ? "Tutup Form" : "+ Tambah Pesanan"}
        </button>
      </div>

      {/* Notifikasi Sukses */}
      {successNotice && (
        <div
          role="status"
          className="mt-6 flex flex-col justify-between gap-3 border border-[#5d7052]/40 bg-[#eef3eb] px-5 py-4 text-sm text-[#334629] sm:flex-row sm:items-center"
        >
          <p>{successNotice.message}</p>
          <div className="flex items-center gap-4">
            <Link
              to={`/studio/orders/${successNotice.orderId}`}
              className="text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4 hover:opacity-80"
            >
              Lihat Detail {successNotice.orderCode ?? "Pesanan"}
            </Link>
            <button
              type="button"
              onClick={() => setSuccessNotice(null)}
              aria-label="Tutup notifikasi"
              className="cursor-pointer text-xs font-semibold uppercase tracking-[0.14em] opacity-70 hover:opacity-100"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Form Tambah Pesanan */}
      {showCreateForm && (
        <section
          aria-label="Formulir Tambah Pesanan"
          className="mt-6 border border-[#c8b28d]/70 bg-[#f1ede5]/80 p-6 sm:p-8"
        >
          <div className="border-b border-[#e9e0d5] pb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
              Pesanan Manual WhatsApp
            </p>
            <h2 className="mt-1 text-2xl text-[#28231f]">Tambah Pesanan Baru</h2>
            <p className="mt-1 text-xs text-[#8e8175]">
              Nomor pesanan (<code className="text-[#40362f]">order_code</code>)
              akan dibuat otomatis dan unik oleh sistem.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleCreateSubmit(e)}
            noValidate
            className="mt-6 grid gap-5 sm:grid-cols-2"
          >
            {formError && (
              <div
                role="alert"
                className="border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24] sm:col-span-2"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
              >
                Nama Pelanggan
              </label>
              <input
                id="order-customer-name"
                type="text"
                disabled={submitting}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Nadira & Fajar"
                className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="order-customer-wa"
                className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
              >
                Nomor WhatsApp
              </label>
              <input
                id="order-customer-wa"
                type="tel"
                disabled={submitting}
                value={customerWhatsapp}
                onChange={(e) => setCustomerWhatsapp(e.target.value)}
                placeholder="Contoh: 081234567890 atau 6281234567890"
                className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="order-template-slug"
                className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
              >
                Tema Undangan
              </label>
              <select
                id="order-template-slug"
                disabled={submitting}
                value={templateSlug}
                onChange={(e) => setTemplateSlug(e.target.value as TemplateSlug)}
                className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
              >
                {TEMPLATE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label} — {option.subtitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-initial-status"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
                >
                  Status Awal Pesanan
                </label>
                <select
                  id="order-initial-status"
                  disabled={submitting}
                  value={initialOrderStatus}
                  onChange={(e) =>
                    setInitialOrderStatus(e.target.value as OrderStatus)
                  }
                  className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                >
                  {ORDER_STATUS_OPTIONS.filter(
                    (option) => option.value !== "published",
                  ).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-payment-status"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
                >
                  Status Pembayaran
                </label>
                <select
                  id="order-payment-status"
                  disabled={submitting}
                  value={initialPaymentStatus}
                  onChange={(e) =>
                    setInitialPaymentStatus(e.target.value as PaymentStatus)
                  }
                  className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                >
                  {PAYMENT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 sm:col-span-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setShowCreateForm(false);
                  setFormError(null);
                }}
                className="button button-outline cursor-pointer disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="button button-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Simpan Pesanan"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filters */}
      <section
        aria-label="Filter dan Pencarian Pesanan"
        className="mt-7 grid gap-4 border border-[#e9e0d5] bg-[#f1ede5]/55 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      >
        <div>
          <label
            htmlFor="orders-search"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Cari Nama / Nomor Pesanan
          </label>
          <input
            id="orders-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama pelanggan atau kode TJ-..."
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 focus:border-[#40362f] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="orders-filter-status"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Status Pesanan
          </label>
          <select
            id="orders-filter-status"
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

        <div>
          <label
            htmlFor="orders-filter-payment"
            className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e8175]"
          >
            Status Pembayaran
          </label>
          <select
            id="orders-filter-payment"
            value={paymentStatusFilter}
            onChange={(e) => {
              setPaymentStatusFilter(e.target.value as PaymentStatus | "all");
              setPage(1);
            }}
            className="mt-1.5 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none"
          >
            <option value="all">Semua Pembayaran</option>
            {PAYMENT_STATUS_OPTIONS.map((option) => (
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

      {/* Content Area: Loading / Error / Empty / List */}
      <section className="mt-6">
        {loading ? (
          <div className="border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
            <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
              Memuat Data Pesanan...
            </p>
            <p className="mt-2 text-xs text-[#8e8175]">
              Sedang mengambil daftar pesanan terbaru dari Studio.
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
              onClick={() => void loadOrders()}
              className="button button-dark mt-5 cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
            <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
              {hasActiveFilters
                ? "Tidak Ada Pesanan yang Cocok"
                : "Belum Ada Pesanan"}
            </p>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#8e8175]">
              {hasActiveFilters
                ? "Coba ubah kata kunci pencarian atau reset filter status untuk melihat pesanan lain."
                : "Catat pesanan pertama yang telah dikonfirmasi melalui WhatsApp dengan tombol Tambah Pesanan."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="button button-outline cursor-pointer"
                >
                  Reset Filter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCreateForm(true)}
                  className="button button-dark cursor-pointer"
                >
                  + Tambah Pesanan Pertama
                </button>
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
                    <th className="px-4 py-3.5">No. Pesanan</th>
                    <th className="px-4 py-3.5">Pelanggan</th>
                    <th className="px-4 py-3.5">WhatsApp</th>
                    <th className="px-4 py-3.5">Tema</th>
                    <th className="px-4 py-3.5">Status Pesanan</th>
                    <th className="px-4 py-3.5">Pembayaran</th>
                    <th className="px-4 py-3.5">Tanggal</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9e0d5] text-sm">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-[#f1ede5]/45"
                    >
                      <td className="px-4 py-4 font-mono text-xs font-medium text-[#28231f]">
                        {order.order_code ?? "—"}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#28231f]">
                        {order.customer_name}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#40362f]/85">
                        {order.customer_whatsapp}
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#40362f]">
                        {TEMPLATE_LABEL_MAP[order.template_slug]}
                      </td>
                      <td className="px-4 py-4">
                        <OrderStatusBadge status={order.order_status} />
                      </td>
                      <td className="px-4 py-4">
                        <PaymentStatusBadge status={order.payment_status} />
                      </td>
                      <td className="px-4 py-4 text-xs text-[#8e8175] whitespace-nowrap">
                        {formatOrderDate(order.created_at)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          to={`/studio/orders/${order.id}`}
                          className="inline-flex items-center border border-[#40362f]/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1]"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Cards */}
            <div className="grid gap-4 lg:hidden">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#e9e0d5] pb-3">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#8e8175]">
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

                  <div className="mt-3.5 grid gap-2 text-xs text-[#40362f]/85 sm:grid-cols-2">
                    <p>
                      <span className="text-[#8e8175]">WhatsApp:</span>{" "}
                      {order.customer_whatsapp}
                    </p>
                    <p>
                      <span className="text-[#8e8175]">Tanggal:</span>{" "}
                      {formatOrderDate(order.created_at)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <OrderStatusBadge status={order.order_status} />
                    <PaymentStatusBadge status={order.payment_status} />
                  </div>

                  <div className="mt-5 border-t border-[#e9e0d5] pt-4">
                    <Link
                      to={`/studio/orders/${order.id}`}
                      className="button button-outline w-full text-center"
                    >
                      Lihat Detail Pesanan
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-[#e9e0d5] pt-5 text-xs text-[#8e8175] sm:flex-row">
              <p>
                Menampilkan {startItem}–{endItem} dari {totalCount} pesanan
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
