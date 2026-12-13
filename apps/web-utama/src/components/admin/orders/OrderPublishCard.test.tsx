import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../../../test/fixtures";
import type { CoupleRecord } from "../../../types/customer";

const libMock = vi.hoisted(() => ({
  publishOrder: vi.fn(),
  updateInvitationSlug: vi.fn(),
  getCoupleByOrderId: vi.fn(),
}));

vi.mock("../../../lib/orders", () => ({
  publishOrder: libMock.publishOrder,
  updateInvitationSlug: libMock.updateInvitationSlug,
}));

vi.mock("../../../lib/customers", () => ({
  getCoupleByOrderId: libMock.getCoupleByOrderId,
}));

import { OrderPublishCard } from "./OrderPublishCard";

function makeCouple(overrides: Partial<CoupleRecord> = {}): CoupleRecord {
  return {
    id: "c1",
    order_id: "7d1d810e-98bf-4877-9458-9d76073e899d",
    bride_full_name: "Rina Ayu Lestari",
    bride_nickname: "Rina",
    bride_father_name: null,
    bride_mother_name: null,
    groom_full_name: "Dimas Putra Pratama",
    groom_nickname: "Dimas",
    groom_father_name: null,
    groom_mother_name: null,
    story: null,
    created_at: "2026-12-13T00:00:00.000Z",
    updated_at: "2026-12-13T00:00:00.000Z",
    ...overrides,
  };
}

const publishButton = () => screen.getByRole("button", { name: /terbitkan undangan/i });
const saveButton = () => screen.getByRole("button", { name: /simpan slug/i });
const slugInput = () => screen.getByLabelText(/slug undangan publik/i);

beforeEach(() => {
  libMock.publishOrder.mockReset();
  libMock.updateInvitationSlug.mockReset();
  libMock.getCoupleByOrderId.mockReset();
  libMock.getCoupleByOrderId.mockResolvedValue(makeCouple());
});

describe("A. saran slug di UI", () => {
  it("menawarkan saran dari nama panggilan pasangan", async () => {
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    expect(
      await screen.findByRole("button", { name: /rina-dimas/i }),
    ).toBeInTheDocument();
  });

  it("memakai nama lengkap jika nama panggilan kosong", async () => {
    libMock.getCoupleByOrderId.mockResolvedValue(
      makeCouple({ bride_nickname: null, groom_nickname: "" }),
    );
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    expect(
      await screen.findByRole("button", {
        name: /rina-ayu-lestari-dimas-putra-pratama/i,
      }),
    ).toBeInTheDocument();
  });

  it("mengisi input saat saran diklik dan admin tetap bisa menyuntingnya", async () => {
    const user = userEvent.setup();
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await user.click(await screen.findByRole("button", { name: /rina-dimas/i }));
    expect(slugInput()).toHaveValue("rina-dimas");

    await user.type(slugInput(), "-2027");
    expect(slugInput()).toHaveValue("rina-dimas-2027");
  });

  it("mengubah huruf besar yang diketik menjadi huruf kecil", async () => {
    const user = userEvent.setup();
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await user.type(slugInput(), "ABC");
    expect(slugInput()).toHaveValue("abc");
  });
});

describe("B. penyimpanan slug di UI", () => {
  it("menyimpan slug valid dan memuat ulang data pesanan", async () => {
    const user = userEvent.setup();
    const onOrderUpdated = vi.fn().mockResolvedValue(undefined);
    libMock.updateInvitationSlug.mockResolvedValue(makeOrder());
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={onOrderUpdated} />);

    await user.type(slugInput(), "rina-dimas");
    await user.click(saveButton());

    expect(libMock.updateInvitationSlug).toHaveBeenCalledWith(
      "7d1d810e-98bf-4877-9458-9d76073e899d",
      "rina-dimas",
    );
    expect(await screen.findByText(/berhasil disimpan/i)).toBeInTheDocument();
    expect(onOrderUpdated).toHaveBeenCalledTimes(1);
  });

  it("menolak slug tidak valid di UI tanpa memanggil server", async () => {
    const user = userEvent.setup();
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await user.type(slugInput(), "ab");
    await user.click(saveButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(/minimal 3/i);
    expect(libMock.updateInvitationSlug).not.toHaveBeenCalled();
  });

  it("menampilkan pesan slug duplikat dari server", async () => {
    const user = userEvent.setup();
    libMock.updateInvitationSlug.mockRejectedValue(
      new Error("Slug ini sudah dipakai pesanan lain. Pilih slug yang berbeda."),
    );
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await user.type(slugInput(), "rina-dimas");
    await user.click(saveButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(/sudah dipakai pesanan lain/i);
  });

  it("menampilkan kesalahan Supabase umum", async () => {
    const user = userEvent.setup();
    libMock.updateInvitationSlug.mockRejectedValue(
      new Error("Akses ditolak atau sesi admin telah berakhir."),
    );
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await user.type(slugInput(), "rina-dimas");
    await user.click(saveButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(/Akses ditolak/i);
  });

  it("tombol Simpan nonaktif jika slug belum berubah atau kosong", () => {
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );
    expect(saveButton()).toBeDisabled();
  });
});

describe("C. penerbitan di UI", () => {
  it("tombol Terbitkan aktif untuk pesanan ber-slug tersimpan dengan data pasangan", async () => {
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );

    await waitFor(() => expect(publishButton()).toBeEnabled());
  });

  it("tombol Terbitkan nonaktif jika pesanan tidak punya slug", async () => {
    render(<OrderPublishCard order={makeOrder()} onOrderUpdated={vi.fn()} />);

    await screen.findByRole("button", { name: /rina-dimas/i });
    expect(publishButton()).toBeDisabled();
    expect(screen.getByText(/simpan slug undangan terlebih dahulu/i)).toBeInTheDocument();
  });

  it("perubahan slug yang belum disimpan menonaktifkan tombol Terbitkan", async () => {
    const user = userEvent.setup();
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );
    await waitFor(() => expect(publishButton()).toBeEnabled());

    await user.type(slugInput(), "-baru");

    expect(publishButton()).toBeDisabled();
    expect(screen.getByText(/belum disimpan/i)).toBeInTheDocument();
  });

  it("tombol Terbitkan nonaktif untuk pesanan cancelled", async () => {
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas", order_status: "cancelled" })}
        onOrderUpdated={vi.fn()}
      />,
    );

    await waitFor(() => expect(libMock.getCoupleByOrderId).toHaveBeenCalled());
    expect(publishButton()).toBeDisabled();
    expect(screen.getByText(/dibatalkan tidak dapat diterbitkan/i)).toBeInTheDocument();
  });

  it("tombol Terbitkan nonaktif jika data pasangan belum ada", async () => {
    libMock.getCoupleByOrderId.mockResolvedValue(null);
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );

    expect(await screen.findByText(/data pasangan belum tersedia/i)).toBeInTheDocument();
    expect(publishButton()).toBeDisabled();
  });

  it("pesanan published tidak dapat diterbitkan ulang dan slug terkunci", async () => {
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas", order_status: "published" })}
        onOrderUpdated={vi.fn()}
      />,
    );

    await waitFor(() => expect(libMock.getCoupleByOrderId).toHaveBeenCalled());
    expect(publishButton()).toBeDisabled();
    expect(slugInput()).toBeDisabled();
    expect(saveButton()).toBeDisabled();
    expect(screen.getByText(/slug dikunci setelah undangan terbit/i)).toBeInTheDocument();
    expect(screen.getByText(/sudah berstatus terbit/i)).toBeInTheDocument();
  });

  it("menerbitkan setelah dialog konfirmasi disetujui", async () => {
    const user = userEvent.setup();
    const onOrderUpdated = vi.fn().mockResolvedValue(undefined);
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    libMock.publishOrder.mockResolvedValue(makeOrder({ order_status: "published" }));
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={onOrderUpdated}
      />,
    );
    await waitFor(() => expect(publishButton()).toBeEnabled());

    await user.click(publishButton());

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(libMock.publishOrder).toHaveBeenCalledWith(
      "7d1d810e-98bf-4877-9458-9d76073e899d",
    );
    expect(await screen.findByText(/berhasil diterbitkan/i)).toBeInTheDocument();
    expect(onOrderUpdated).toHaveBeenCalledTimes(1);
  });

  it("tidak menerbitkan jika dialog konfirmasi dibatalkan", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );
    await waitFor(() => expect(publishButton()).toBeEnabled());

    await user.click(publishButton());

    expect(libMock.publishOrder).not.toHaveBeenCalled();
  });

  it("menampilkan kesalahan jika penerbitan gagal", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    libMock.publishOrder.mockRejectedValue(new Error("Gagal memproses data pesanan ke server."));
    render(
      <OrderPublishCard
        order={makeOrder({ invitation_slug: "rina-dimas" })}
        onOrderUpdated={vi.fn()}
      />,
    );
    await waitFor(() => expect(publishButton()).toBeEnabled());

    await user.click(publishButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(/Gagal memproses/i);
  });
});
