import {
  ORDER_STATUS_LABEL_MAP,
  PAYMENT_STATUS_LABEL_MAP,
  type OrderStatus,
  type PaymentStatus,
} from "../../types/order";

const ORDER_STATUS_CLASS_MAP: Record<OrderStatus, string> = {
  new: "border-[#c8b28d] bg-[#f1ede5] text-[#40362f]",
  awaiting_customer_data: "border-[#c8b28d]/70 bg-[#faf5ec] text-[#7a5d2f]",
  data_review: "border-[#8e8175]/50 bg-[#efebe6] text-[#40362f]",
  in_progress: "border-[#6b5a4e]/40 bg-[#ebe4dc] text-[#28231f]",
  published: "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]",
  cancelled: "border-[#9c4f44]/35 bg-[#f9ecea] text-[#6b2d24]",
};

const PAYMENT_STATUS_CLASS_MAP: Record<PaymentStatus, string> = {
  unpaid: "border-[#9c4f44]/35 bg-[#f9ecea] text-[#6b2d24]",
  pending: "border-[#c8b28d]/80 bg-[#faf5ec] text-[#7a5d2f]",
  paid: "border-[#5d7052]/40 bg-[#eef3eb] text-[#334629]",
  refunded: "border-[#8e8175]/45 bg-[#f1ede5] text-[#5c5249]",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${ORDER_STATUS_CLASS_MAP[status]}`}
    >
      {ORDER_STATUS_LABEL_MAP[status]}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${PAYMENT_STATUS_CLASS_MAP[status]}`}
    >
      {PAYMENT_STATUS_LABEL_MAP[status]}
    </span>
  );
}
