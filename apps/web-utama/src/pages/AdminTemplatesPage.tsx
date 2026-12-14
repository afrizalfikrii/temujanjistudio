import { useEffect, useState } from "react";
import { StudioLayout } from "../components/admin/StudioLayout";
import { TEMPLATES } from "../data/templates";
import { listOrders } from "../lib/orders";
import type { OrderRecord } from "../types/order";

export function AdminTemplatesPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listOrders({
      search: "",
      orderStatus: "all",
      paymentStatus: "all",
      page: 1,
      pageSize: 500,
    })
      .then((result) => {
        if (!cancelled) setOrders(result.orders);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <StudioLayout headerLabel="Katalog Tema">
      <div className="border-b border-[#e9e0d5] pb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
          Temu Janji Studio · Templates
        </p>
        <h1 className="mt-3 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
          Enam Tema Undangan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8e8175]">
          Daftar seluruh tema undangan yang tersedia beserta jumlah pesanan dan
          tautan pratinjau langsungnya.
        </p>
      </div>

      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template) => {
          const publicSlug = template.name.toLowerCase();
          const matchingOrders = orders.filter(
            (order) => order.template_slug === publicSlug,
          );
          const publishedCount = matchingOrders.filter(
            (order) => order.order_status === "published",
          ).length;

          return (
            <article
              key={template.id}
              className="flex flex-col justify-between border border-[#e9e0d5] bg-[#f1ede5]/55"
            >
              <div>
                <div className="aspect-[4/5] overflow-hidden border-b border-[#e9e0d5] bg-[#ebe4d8]">
                  <img
                    src={template.previewImageUrl}
                    srcSet={template.previewImageSrcSet}
                    sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 320px"
                    width={800}
                    height={1000}
                    alt={template.previewImageAlt}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
                      {template.type}
                    </span>
                    <span className="border border-[#c8b28d]/60 px-2 py-0.5 font-mono text-[10px] text-[#40362f]">
                      /{publicSlug}
                    </span>
                  </div>

                  <h2 className="mt-2 font-['Italiana',serif] text-2xl text-[#28231f]">
                    {template.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c5249]">
                    {template.description}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#e9e0d5] px-5 py-4">
                <div className="flex items-center justify-between text-xs text-[#5c5249]">
                  <span>
                    Pesanan:{" "}
                    <strong className="text-[#28231f]">
                      {loading ? "..." : matchingOrders.length}
                    </strong>
                  </span>
                  <span>
                    Terbit:{" "}
                    <strong className="text-[#28231f]">
                      {loading ? "..." : publishedCount}
                    </strong>
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-[#8e8175]">
                    {template.price}
                  </span>
                  {template.demoAvailable ? (
                    <a
                      href={template.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button button-outline px-4 py-2 text-[10px]"
                    >
                      Buka Demo
                    </a>
                  ) : (
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#8e8175]">
                      Demo Belum Aktif
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </StudioLayout>
  );
}
