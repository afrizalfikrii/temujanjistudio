import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "../components/admin/OrderStatusBadge";
import { StudioLayout } from "../components/admin/StudioLayout";
import { CoupleSectionForm } from "../components/admin/customers/CoupleSectionForm";
import { EventsSectionManager } from "../components/admin/customers/EventsSectionManager";
import { GallerySectionManager } from "../components/admin/customers/GallerySectionManager";
import { InvitationContentForm } from "../components/admin/customers/InvitationContentForm";
import { RsvpWishesSectionManager } from "../components/admin/customers/RsvpWishesSectionManager";
import {
  getCoupleByOrderId,
  getInvitationContentByOrderId,
  listEventsByOrderId,
  listGalleryWithSignedUrls,
  listRsvpsByOrderId,
  listWishesByOrderId,
} from "../lib/customers";
import { getOrderById } from "../lib/orders";
import type {
  CoupleRecord,
  EventRecord,
  GalleryItemWithUrl,
  InvitationContentRecord,
  RsvpRecord,
  WishRecord,
} from "../types/customer";
import {
  TEMPLATE_LABEL_MAP,
  formatOrderDate,
  normalizeWhatsapp,
  type OrderRecord,
} from "../types/order";

type CustomerTabId = "couples" | "events" | "content" | "galleries" | "rsvp_wishes";

export function AdminCustomerDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [activeTab, setActiveTab] = useState<CustomerTabId>("couples");
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [couple, setCouple] = useState<CoupleRecord | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [invitationContent, setInvitationContent] =
    useState<InvitationContentRecord | null>(null);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryItemWithUrl[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [wishes, setWishes] = useState<WishRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const loadAllCustomerData = useCallback(async () => {
    if (!orderId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError(null);
    setNotFound(false);

    try {
      const orderRecord = await getOrderById(orderId);
      if (!orderRecord) {
        setOrder(null);
        setNotFound(true);
        return;
      }

      const [coupleData, eventsData, contentData, galleryData, rsvpsData, wishesData] =
        await Promise.all([
          getCoupleByOrderId(orderRecord.id),
          listEventsByOrderId(orderRecord.id),
          getInvitationContentByOrderId(orderRecord.id),
          listGalleryWithSignedUrls(orderRecord.id),
          listRsvpsByOrderId(orderRecord.id),
          listWishesByOrderId(orderRecord.id),
        ]);

      setOrder(orderRecord);
      setCouple(coupleData);
      setEvents(eventsData);
      setInvitationContent(contentData);
      setGalleryPhotos(galleryData);
      setRsvps(rsvpsData);
      setWishes(wishesData);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data pelanggan. Silakan coba kembali.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  const reloadEvents = useCallback(async () => {
    if (!order) return;
    const rows = await listEventsByOrderId(order.id);
    setEvents(rows);
  }, [order]);

  const reloadGallery = useCallback(async () => {
    if (!order) return;
    const rows = await listGalleryWithSignedUrls(order.id);
    setGalleryPhotos(rows);
  }, [order]);

  const reloadRsvpWishes = useCallback(async () => {
    if (!order) return;
    const [rsvpRows, wishRows] = await Promise.all([
      listRsvpsByOrderId(order.id),
      listWishesByOrderId(order.id),
    ]);
    setRsvps(rsvpRows);
    setWishes(wishRows);
  }, [order]);

  useEffect(() => {
    void loadAllCustomerData();
  }, [loadAllCustomerData]);

  const waDigits = order ? normalizeWhatsapp(order.customer_whatsapp) : "";

  return (
    <StudioLayout headerLabel="Customer Invitation Data">
      <div className="border-b border-[#e9e0d5] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/studio/customers"
            className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175] transition hover:text-[#40362f]"
          >
            ← Kembali ke Daftar Pelanggan
          </Link>

          {order && (
            <Link
              to={`/studio/orders/${order.id}`}
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#40362f] underline underline-offset-4 hover:opacity-75"
            >
              Kelola Status Order →
            </Link>
          )}
        </div>

        {order && (
          <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#8e8175]">
                <span>{order.order_code ?? order.id}</span>
                <span>·</span>
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#40362f]">
                  {TEMPLATE_LABEL_MAP[order.template_slug]}
                </span>
                <span>·</span>
                <span className="font-sans">
                  {formatOrderDate(order.created_at)}
                </span>
              </div>
              <h1 className="mt-1.5 text-4xl tracking-tight text-[#28231f]">
                {order.customer_name}
              </h1>
              <p className="mt-1.5 text-xs text-[#40362f]/80">
                WhatsApp: {order.customer_whatsapp}
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-2 font-semibold uppercase tracking-[0.12em] text-[#40362f] underline underline-offset-4"
                  >
                    Chat WA ↗
                  </a>
                )}
              </p>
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
            Memuat Workspace Pelanggan...
          </p>
          <p className="mt-2 text-xs text-[#8e8175]">
            Mengambil data pasangan, acara, konten, dan galeri dari Supabase.
          </p>
        </div>
      ) : fetchError ? (
        <div
          role="alert"
          className="mt-8 border border-[#9c4f44]/35 bg-[#f9ecea] px-6 py-10 text-center text-[#6b2d24]"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
            Gagal Memuat Data
          </p>
          <p className="mt-2 text-sm">{fetchError}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadAllCustomerData()}
              className="button button-dark cursor-pointer"
            >
              Coba Lagi
            </button>
            <Link to="/studio/customers" className="button button-outline">
              Kembali
            </Link>
          </div>
        </div>
      ) : notFound || !order ? (
        <div className="mt-8 border border-[#e9e0d5] bg-[#f1ede5]/50 px-6 py-14 text-center">
          <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
            Data Pelanggan Tidak Ditemukan
          </p>
          <p className="mt-2.5 text-sm text-[#8e8175]">
            Pesanan terkait tidak tersedia atau Anda tidak memiliki akses.
          </p>
          <Link to="/studio/customers" className="button button-dark mt-6">
            Kembali ke Daftar Pelanggan
          </Link>
        </div>
      ) : (
        <div className="mt-7">
          {/* Tab Navigation */}
          <div
            role="tablist"
            aria-label="Bagian Data Pelanggan"
            className="flex flex-wrap gap-2 border-b border-[#e9e0d5] pb-4"
          >
            {(
              [
                {
                  id: "couples",
                  label: couple ? "Data Pasangan ✓" : "Data Pasangan",
                },
                {
                  id: "events",
                  label: `Acara (${events.length})`,
                },
                {
                  id: "content",
                  label: invitationContent
                    ? "Konten Undangan ✓"
                    : "Konten Undangan",
                },
                {
                  id: "galleries",
                  label: `Galeri (${galleryPhotos.length})`,
                },
                {
                  id: "rsvp_wishes",
                  label: `RSVP & Ucapan (${rsvps.length} · ${wishes.length})`,
                },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${
                    selected
                      ? "border-[#40362f] bg-[#40362f] text-[#f8f6f1]"
                      : "border-[#e9e0d5] bg-[#f1ede5]/60 text-[#40362f] hover:border-[#c8b28d]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {activeTab === "couples" && (
              <CoupleSectionForm
                orderId={order.id}
                couple={couple}
                onSaved={(updated) => setCouple(updated)}
              />
            )}

            {activeTab === "events" && (
              <EventsSectionManager
                orderId={order.id}
                events={events}
                onReload={reloadEvents}
              />
            )}

            {activeTab === "content" && (
              <InvitationContentForm
                orderId={order.id}
                order={order}
                couple={couple}
                invitationContent={invitationContent}
                onSaved={(updated) => setInvitationContent(updated)}
              />
            )}

            {activeTab === "galleries" && (
              <GallerySectionManager
                orderId={order.id}
                photos={galleryPhotos}
                onReload={reloadGallery}
              />
            )}

            {activeTab === "rsvp_wishes" && (
              <RsvpWishesSectionManager
                rsvps={rsvps}
                wishes={wishes}
                onReload={reloadRsvpWishes}
              />
            )}
          </div>
        </div>
      )}
    </StudioLayout>
  );
}
