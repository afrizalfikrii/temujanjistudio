import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../test/fixtures";

const mocks = vi.hoisted(() => ({
  getOrderById: vi.fn(),
  updateOrder: vi.fn(),
  listOrders: vi.fn(),
  createOrder: vi.fn(),
  getCoupleByOrderId: vi.fn(),
  listFormTokensByOrderId: vi.fn(),
}));

vi.mock("../lib/orders", () => ({
  getOrderById: mocks.getOrderById,
  updateOrder: mocks.updateOrder,
  listOrders: mocks.listOrders,
  createOrder: mocks.createOrder,
}));

vi.mock("../lib/customers", () => ({
  getCoupleByOrderId: mocks.getCoupleByOrderId,
}));

vi.mock("../lib/formTokens", () => ({
  listFormTokensByOrderId: mocks.listFormTokensByOrderId,
  createCustomerFormLink: vi.fn(),
  revokeActiveFormTokens: vi.fn(),
}));

vi.mock("../components/admin/StudioLayout", () => ({
  StudioLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { AdminOrderDetailPage } from "./AdminOrderDetailPage";
import { AdminOrdersPage } from "./AdminOrdersPage";

const ORDER_ID = "7d1d810e-98bf-4877-9458-9d76073e899d";

beforeEach(() => {
  mocks.getOrderById.mockReset();
  mocks.updateOrder.mockReset();
  mocks.listOrders.mockReset();
  mocks.createOrder.mockReset();
  mocks.getCoupleByOrderId.mockReset();
  mocks.listFormTokensByOrderId.mockReset();

  mocks.getCoupleByOrderId.mockResolvedValue(null);
  mocks.listFormTokensByOrderId.mockResolvedValue([]);
  mocks.listOrders.mockResolvedValue({ orders: [], totalCount: 0 });
});

describe("Pembatasan opsi published di UI admin", () => {
  it("menghilangkan opsi published pada dropdown status pesanan yang belum terbit", async () => {
    mocks.getOrderById.mockResolvedValue(makeOrder({ order_status: "data_review" }));

    render(
      <MemoryRouter initialEntries={[`/studio/orders/${ORDER_ID}`]}>
        <Routes>
          <Route path="/studio/orders/:id" element={<AdminOrderDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const statusSelect = await screen.findByLabelText(/status pesanan/i);
    const options = within(statusSelect).getAllByRole("option") as HTMLOptionElement[];
    expect(options.map((opt) => opt.value)).not.toContain("published");
  });

  it("tetap mengizinkan pembaruan pembayaran dan catatan pada pesanan yang sudah terbit", async () => {
    const user = userEvent.setup();
    const publishedOrder = makeOrder({
      order_status: "published",
      payment_status: "pending",
      invitation_slug: "rina-dimas",
      internal_notes: "catatan awal",
    });
    mocks.getOrderById.mockResolvedValue(publishedOrder);
    mocks.updateOrder.mockResolvedValue({
      ...publishedOrder,
      payment_status: "paid",
      internal_notes: "catatan sesudah terbit",
    });

    render(
      <MemoryRouter initialEntries={[`/studio/orders/${ORDER_ID}`]}>
        <Routes>
          <Route path="/studio/orders/:id" element={<AdminOrderDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const statusSelect = await screen.findByLabelText(/status pesanan/i);
    expect(statusSelect).toHaveValue("published");

    await user.selectOptions(screen.getByLabelText(/status pembayaran/i), "paid");
    const notesInput = screen.getByLabelText(/catatan internal/i);
    await user.clear(notesInput);
    await user.type(notesInput, "catatan sesudah terbit");
    await user.click(screen.getByRole("button", { name: /simpan perubahan/i }));

    await waitFor(() => {
      expect(mocks.updateOrder).toHaveBeenCalledWith(ORDER_ID, {
        order_status: "published",
        payment_status: "paid",
        internal_notes: "catatan sesudah terbit",
      });
    });
    expect(await screen.findByText(/berhasil disimpan/i)).toBeInTheDocument();
  });

  it("menghilangkan opsi published pada status awal form tambah pesanan", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/studio/orders"]}>
        <Routes>
          <Route path="/studio/orders" element={<AdminOrdersPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: /tambah pesanan/i }));

    const initialSelect = screen.getByLabelText(/status awal pesanan/i);
    const initialOptions = within(initialSelect).getAllByRole(
      "option",
    ) as HTMLOptionElement[];
    expect(initialOptions.map((opt) => opt.value)).not.toContain("published");

    const filterSelect = screen.getByLabelText(/^status pesanan$/i);
    const filterOptions = within(filterSelect).getAllByRole(
      "option",
    ) as HTMLOptionElement[];
    expect(filterOptions.map((opt) => opt.value)).toContain("published");
  });
});
