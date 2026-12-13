import type { OrderRecord } from "../types/order";

/** Pesanan fiktif untuk pengujian. Bukan data pelanggan sungguhan. */
export function makeOrder(overrides: Partial<OrderRecord> = {}): OrderRecord {
  return {
    id: "7d1d810e-98bf-4877-9458-9d76073e899d",
    order_code: "TJ-TEST-0001",
    customer_name: "PELANGGAN UJI",
    customer_whatsapp: "6280000000000",
    template_slug: "classique",
    order_status: "in_progress",
    payment_status: "paid",
    invitation_slug: null,
    internal_notes: "catatan uji",
    created_at: "2026-12-13T00:00:00.000Z",
    updated_at: "2026-12-13T00:00:00.000Z",
    ...overrides,
  };
}
