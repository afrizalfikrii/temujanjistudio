import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../test/fixtures";

interface QueryResult {
  data: unknown;
  error: { code?: string; message?: string } | null;
}

// Tiruan klien Supabase: tidak ada koneksi jaringan, tidak menyentuh database.
const mock = vi.hoisted(() => ({
  results: [] as QueryResult[],
  updates: [] as Record<string, unknown>[],
  fromCalls: [] as string[],
}));

vi.mock("./supabase", () => {
  const builder = {
    select: () => builder,
    eq: () => builder,
    update: (payload: Record<string, unknown>) => {
      mock.updates.push(payload);
      return builder;
    },
    maybeSingle: () =>
      Promise.resolve(mock.results.shift() ?? { data: null, error: null }),
  };
  return {
    supabase: {
      from: (table: string) => {
        mock.fromCalls.push(table);
        return builder;
      },
    },
  };
});

import { createOrder, publishOrder, updateInvitationSlug, updateOrder } from "./orders";

const ORDER_ID = "7d1d810e-98bf-4877-9458-9d76073e899d";

beforeEach(() => {
  mock.results = [];
  mock.updates = [];
  mock.fromCalls = [];
});

describe("B. penyimpanan slug (updateInvitationSlug)", () => {
  it("menyimpan slug valid dan hanya mengubah kolom invitation_slug", async () => {
    mock.results.push({
      data: makeOrder({ invitation_slug: "rina-dimas" }),
      error: null,
    });

    const result = await updateInvitationSlug(ORDER_ID, "  rina-dimas  ");

    expect(result.invitation_slug).toBe("rina-dimas");
    expect(mock.updates).toEqual([{ invitation_slug: "rina-dimas" }]);
  });

  it("menolak slug duplikat (kode 23505) dengan pesan yang jelas", async () => {
    mock.results.push({ data: null, error: { code: "23505", message: "duplicate" } });

    await expect(updateInvitationSlug(ORDER_ID, "rina-dimas")).rejects.toThrow(
      /sudah dipakai pesanan lain/i,
    );
  });

  it("menolak slug tidak valid tanpa memanggil database", async () => {
    await expect(updateInvitationSlug(ORDER_ID, "ab")).rejects.toThrow(/minimal 3/i);
    await expect(updateInvitationSlug(ORDER_ID, "classique")).rejects.toThrow(
      /dicadangkan/i,
    );
    expect(mock.fromCalls).toHaveLength(0);
  });

  it("menolak ID pesanan yang bukan UUID", async () => {
    await expect(updateInvitationSlug("bukan-uuid", "rina-dimas")).rejects.toThrow(
      /ID pesanan tidak valid/i,
    );
    expect(mock.fromCalls).toHaveLength(0);
  });

  it("menampilkan pesan akses ditolak untuk kesalahan izin (42501)", async () => {
    mock.results.push({ data: null, error: { code: "42501", message: "denied" } });

    await expect(updateInvitationSlug(ORDER_ID, "rina-dimas")).rejects.toThrow(
      /Akses ditolak/i,
    );
  });

  it("menampilkan pesan umum untuk kesalahan Supabase lain tanpa membocorkan detail", async () => {
    mock.results.push({
      data: null,
      error: { code: "XX000", message: "detail internal rahasia" },
    });

    const promise = updateInvitationSlug(ORDER_ID, "rina-dimas");
    await expect(promise).rejects.toThrow(/Gagal memproses data pesanan/i);
    await expect(promise).rejects.not.toThrow(/rahasia/i);
  });

  it("melaporkan pesanan tidak ditemukan jika tidak ada baris yang diubah", async () => {
    mock.results.push({ data: null, error: null });

    await expect(updateInvitationSlug(ORDER_ID, "rina-dimas")).rejects.toThrow(
      /tidak ditemukan/i,
    );
  });
});

describe("C. penerbitan (publishOrder)", () => {
  it("menerbitkan pesanan ber-slug dengan hanya mengubah order_status", async () => {
    const current = makeOrder({ invitation_slug: "rina-dimas" });
    mock.results.push({ data: current, error: null });
    mock.results.push({
      data: { ...current, order_status: "published" },
      error: null,
    });

    const result = await publishOrder(ORDER_ID);

    expect(result.order_status).toBe("published");
    // Payload update hanya berisi order_status: payment_status, internal_notes, slug tidak disentuh.
    expect(mock.updates).toEqual([{ order_status: "published" }]);
    expect(result.payment_status).toBe(current.payment_status);
    expect(result.internal_notes).toBe(current.internal_notes);
    expect(result.invitation_slug).toBe("rina-dimas");
  });

  it("menolak pesanan tanpa slug dan tidak menulis ke database", async () => {
    mock.results.push({ data: makeOrder({ invitation_slug: null }), error: null });

    await expect(publishOrder(ORDER_ID)).rejects.toThrow(/slug undangan/i);
    expect(mock.updates).toHaveLength(0);
  });

  it("menolak pesanan yang dibatalkan dan tidak menulis ke database", async () => {
    mock.results.push({
      data: makeOrder({ invitation_slug: "rina-dimas", order_status: "cancelled" }),
      error: null,
    });

    await expect(publishOrder(ORDER_ID)).rejects.toThrow(/dibatalkan/i);
    expect(mock.updates).toHaveLength(0);
  });

  it("menolak pesanan yang tidak ditemukan", async () => {
    mock.results.push({ data: null, error: null });

    await expect(publishOrder(ORDER_ID)).rejects.toThrow(/tidak ditemukan/i);
    expect(mock.updates).toHaveLength(0);
  });

  it("menolak ID pesanan yang bukan UUID", async () => {
    await expect(publishOrder("bukan-uuid")).rejects.toThrow(/ID pesanan tidak valid/i);
    expect(mock.fromCalls).toHaveLength(0);
  });

  it("meneruskan kesalahan Supabase saat update dengan pesan aman", async () => {
    mock.results.push({
      data: makeOrder({ invitation_slug: "rina-dimas" }),
      error: null,
    });
    mock.results.push({ data: null, error: { code: "42501", message: "denied" } });

    await expect(publishOrder(ORDER_ID)).rejects.toThrow(/Akses ditolak/i);
  });
});

describe("D. pembatasan jalur penerbitan lama (updateOrder & createOrder)", () => {
  it("menolak updateOrder mengubah status non-published menjadi published", async () => {
    mock.results.push({
      data: makeOrder({ order_status: "data_review", invitation_slug: "rina-dimas" }),
      error: null,
    });

    await expect(
      updateOrder(ORDER_ID, {
        order_status: "published",
        payment_status: "paid",
        internal_notes: "catatan baru",
      }),
    ).rejects.toThrow(/publishOrder/i);
    expect(mock.updates).toHaveLength(0);
  });

  it("mengizinkan updateOrder memperbarui pembayaran dan catatan pada pesanan yang sudah published", async () => {
    const publishedOrder = makeOrder({
      order_status: "published",
      payment_status: "pending",
      invitation_slug: "rina-dimas",
      internal_notes: "lama",
    });
    mock.results.push({ data: publishedOrder, error: null });
    mock.results.push({
      data: {
        ...publishedOrder,
        payment_status: "paid",
        internal_notes: "catatan diperbarui",
      },
      error: null,
    });

    const result = await updateOrder(ORDER_ID, {
      order_status: "published",
      payment_status: "paid",
      internal_notes: "catatan diperbarui",
    });

    expect(result.order_status).toBe("published");
    expect(result.payment_status).toBe("paid");
    expect(result.internal_notes).toBe("catatan diperbarui");
    expect(mock.updates).toEqual([
      {
        order_status: "published",
        payment_status: "paid",
        internal_notes: "catatan diperbarui",
      },
    ]);
  });

  it("menolak createOrder dengan status awal published tanpa memanggil database", async () => {
    await expect(
      createOrder({
        customer_name: "PELANGGAN UJI",
        customer_whatsapp: "080000000000",
        template_slug: "classique",
        order_status: "published",
        payment_status: "unpaid",
      }),
    ).rejects.toThrow(/Sudah Terbit/i);
    expect(mock.fromCalls).toHaveLength(0);
  });
});
