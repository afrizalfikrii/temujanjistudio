import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "../components/admin/OrderStatusBadge";
import { OrderCouplePortalCard } from "../components/admin/orders/OrderCouplePortalCard";
import { OrderFormLinkCard } from "../components/admin/orders/OrderFormLinkCard";
import { OrderPublishCard } from "../components/admin/orders/OrderPublishCard";
import { StudioLayout } from "../components/admin/StudioLayout";
import { getOrderById, updateOrder } from "../lib/orders";
import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  TEMPLATE_LABEL_MAP,
  TEMPLATE_OPTIONS,
  formatOrderDate,
  isValidOrderStatus,
  isValidPaymentStatus,
  normalizeWhatsapp,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
} from "../types/order";

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [orderStatus, setOrderStatus] = useState<OrderStatus>("new");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("unpaid");
  const [internalNotes, setInternalNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const loadOrder = useCallback(
    async (silent = false) => {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      if (!silent) {
        setLoading(true);
      }
      setFetchError(null);
      setNotFound(false);

      try {
        const record = await getOrderById(id);
        if (!record) {
          setOrder(null);
          setNotFound(true);
          return;
        }

        setOrder(record);
        setOrderStatus(record.order_status);
        setPaymentStatus(record.payment_status);
        setInternalNotes(record.internal_notes ?? "");
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : "Gagal memuat detail pesanan. Silakan coba kembali.",
        );
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [id],
  );

  const refreshOrder = useCallback(() => loadOrder(true), [loadOrder]);

  useEffect(() => {
    void loadOrder(false);
  }, [loadOrder]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!order || saving) return;

    setSaveError(null);
    setSaveSuccess(null);

    if (!isValidOrderStatus(orderStatus)) {
      setSaveError("Status pesanan yang dipilih tidak valid.");
      return;
    }

    if (orderStatus === "published" && order.order_status !== "published") {
      setSaveError(
        "Status Sudah Terbit tidak dapat dipilih langsung di sini. Gunakan panel Penerbitan Undangan.",
      );
      return;
    }

    if (!isValidPaymentStatus(paymentStatus)) {
      setSaveError("Status pembayaran yang dipilih tidak valid.");
      return;
    }

    if (internalNotes.trim().length > 2000) {
      setSaveError("Catatan internal maksimal 2000 karakter.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateOrder(order.id, {
        order_status: orderStatus,
        payment_status: paymentStatus,
        internal_notes: internalNotes.trim() || null,
      });

      setOrder(updated);
      setOrderStatus(updated.order_status);
      setPaymentStatus(updated.payment_status);
      setInternalNotes(updated.internal_notes ?? "");
      setSaveSuccess("Perubahan status dan catatan pesanan berhasil disimpan.");
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan perubahan pesanan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    order !== null &&
    (orderStatus !== order.order_status ||
      paymentStatus !== order.payment_status ||
      internalNotes.trim() !== (order.internal_notes ?? "").trim());

  const templateMeta = order
    ? TEMPLATE_OPTIONS.find((item) => item.value === order.template_slug)
    : undefined;

  return (
    <StudioLayout headerLabel="Order Detail">
      <div className="border-b border-[#e9e0d5] pb-6">
        <Link
          to="/studio/orders"
          className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175] transition hover:text-[#40362f]"
        >
          ← Kembali ke Daftar Pesanan
        </Link>

        {order && (
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-[#8e8175]">
                {order.order_code ?? order.id}
              </p>
              <h1 className="mt-1.5 text-4xl tracking-tight text-[#28231f]">
                {order.customer_name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <OrderStatusBadge status={order.order_status} />
              <PaymentStatusBadge status={order.payment_status} />
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-8 border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
          <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
            Memuat Detail Pesanan...
          </p>
        </div>
      ) : fetchError ? (
        <div
          role="alert"
          className="mt-8 border border-[#9c4f44]/35 bg-[#f9ecea] px-6 py-10 text-center text-[#6b2d24]"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
            Terjadi Kesalahan
          </p>
          <p className="mt-2 text-sm">{fetchError}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadOrder()}
              className="button button-dark cursor-pointer"
            >
              Coba Lagi
            </button>
            <Link to="/studio/orders" className="button button-outline">
              Kembali
            </Link>
          </div>
        </div>
      ) : notFound || !order ? (
        <div className="mt-8 border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            Pesanan Tidak Ditemukan
          </p>
          <p className="mt-2.5 text-sm text-[#8e8175]">
            Data pesanan dengan ID tersebut tidak tersedia atau Anda tidak
            memiliki akses.
          </p>
          <Link to="/studio/orders" className="button button-dark mt-6">
            Kembali ke Daftar Pesanan
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Informasi Pesanan & Pelanggan */}
          <div className="space-y-6">
            <section className="border border-[#e9e0d5] bg-[#f1ede5]/60 p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                Informasi Pelanggan &amp; Tema
              </p>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Nama Pelanggan
                  </dt>
                  <dd className="mt-1 font-medium text-[#28231f]">
                    {order.customer_name}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Nomor WhatsApp
                  </dt>
                  <dd className="mt-1 text-[#28231f]">
                    <span>{order.customer_whatsapp}</span>
                    {normalizeWhatsapp(order.customer_whatsapp) && (
                      <a
                        href={`https://wa.me/${normalizeWhatsapp(order.customer_whatsapp)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8e8175] underline underline-offset-4 hover:text-[#40362f]"
                      >
                        Chat WA ↗
                      </a>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Tema Dipilih
                  </dt>
                  <dd className="mt-1 font-medium text-[#28231f]">
                    {TEMPLATE_LABEL_MAP[order.template_slug]}
                    {templateMeta?.subtitle
                      ? ` (${templateMeta.subtitle})`
                      : ""}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Slug Undangan Publik
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-[#40362f]">
                    {order.invitation_slug ?? "Belum diterbitkan"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="border border-[#e9e0d5] bg-[#f8f6f1] p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                Metadata Pesanan
              </p>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Nomor Pesanan
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-medium text-[#28231f]">
                    {order.order_code ?? "—"}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    ID Record
                  </dt>
                  <dd className="mt-1 break-all font-mono text-[11px] text-[#8e8175]">
                    {order.id}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Tanggal Pembuatan
                  </dt>
                  <dd className="mt-1 text-xs text-[#40362f]">
                    {formatOrderDate(order.created_at)}
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                    Terakhir Diperbarui
                  </dt>
                  <dd className="mt-1 text-xs text-[#40362f]">
                    {formatOrderDate(order.updated_at)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-[#e9e0d5] pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                  Catatan Internal Tersimpan
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#40362f]/90">
                  {order.internal_notes?.trim()
                    ? order.internal_notes
                    : "Belum ada catatan internal."}
                </p>
              </div>
            </section>

            <OrderFormLinkCard order={order} onOrderUpdated={refreshOrder} />

            <OrderPublishCard order={order} onOrderUpdated={refreshOrder} />

            <OrderCouplePortalCard order={order} />
          </div>

          {/* Form Ubah Status & Catatan Internal */}
          <section className="h-fit border border-[#c8b28d]/70 bg-[#f1ede5]/75 p-6 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
              Pembaruan Admin
            </p>
            <h2 className="mt-1.5 text-3xl text-[#28231f]">
              Kelola Status Pesanan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#8e8175]">
              Perubahan divalidasi sesuai ketentuan status pesanan dan
              pembayaran pada database Temu Janji Studio.
            </p>

            <form
              onSubmit={(e) => void handleSave(e)}
              noValidate
              className="mt-6 space-y-5"
            >
              {saveError && (
                <div
                  role="alert"
                  className="border border-[#9c4f44]/35 bg-[#f9ecea] px-4 py-3 text-xs leading-relaxed text-[#6b2d24]"
                >
                  {saveError}
                </div>
              )}

              {saveSuccess && (
                <div
                  role="status"
                  className="border border-[#5d7052]/40 bg-[#eef3eb] px-4 py-3 text-xs leading-relaxed text-[#334629]"
                >
                  {saveSuccess}
                </div>
              )}

              <div>
                <label
                  htmlFor="detail-order-status"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
                >
                  Status Pesanan
                </label>
                <select
                  id="detail-order-status"
                  disabled={saving}
                  value={orderStatus}
                  onChange={(e) => {
                    setOrderStatus(e.target.value as OrderStatus);
                    setSaveSuccess(null);
                  }}
                  className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                >
                  {ORDER_STATUS_OPTIONS.filter(
                    (option) =>
                      option.value !== "published" ||
                      order.order_status === "published",
                  ).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-payment-status"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
                >
                  Status Pembayaran
                </label>
                <select
                  id="detail-payment-status"
                  disabled={saving}
                  value={paymentStatus}
                  onChange={(e) => {
                    setPaymentStatus(e.target.value as PaymentStatus);
                    setSaveSuccess(null);
                  }}
                  className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                >
                  {PAYMENT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-internal-notes"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]"
                >
                  Catatan Internal
                </label>
                <textarea
                  id="detail-internal-notes"
                  rows={4}
                  maxLength={2000}
                  disabled={saving}
                  value={internalNotes}
                  onChange={(e) => {
                    setInternalNotes(e.target.value);
                    setSaveSuccess(null);
                  }}
                  placeholder="Catatan konfirmasi harga, permintaan khusus, atau progres pengerjaan..."
                  className="mt-2 w-full border border-[#40362f]/20 bg-[#f8f6f1] px-4 py-3 text-sm text-[#28231f] placeholder:text-[#8e8175]/60 focus:border-[#40362f] focus:outline-none disabled:opacity-60"
                />
                <p className="mt-1 text-right text-[10px] text-[#8e8175]">
                  {internalNotes.length}/2000
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || !hasChanges}
                className="button button-dark w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-55"
              >
                {saving ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
              </button>
            </form>
          </section>
        </div>
      )}
    </StudioLayout>
  );
}
