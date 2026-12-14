import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CustomerFormPage } from "./CustomerFormPage";
import * as formTokens from "../lib/formTokens";

describe("CustomerFormPage 7 langkah & alur data keluarga", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("mengisi 7 langkah lengkap termasuk jenis kelamin, urutan anak, timeline, dan mengirim payload lengkap", async () => {
    const user = userEvent.setup();
    vi.spyOn(formTokens, "fetchCustomerFormSession").mockResolvedValue({
      ok: true,
      expires_at: "2027-01-01T00:00:00Z",
      max_gallery_photos: 12,
      order: {
        order_code: "TJ-2026-001",
        customer_name: "Sekar & Arya",
        template_slug: "pusaka",
      },
      couple: null,
      events: [],
      invitation_content: null,
      galleries: [],
    });

    const submitSpy = vi
      .spyOn(formTokens, "submitCustomerForm")
      .mockResolvedValue({ ok: true });

    render(
      <MemoryRouter initialEntries={["/form/test-token-1234567890123456"]}>
        <Routes>
          <Route path="/form/:token" element={<CustomerFormPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByText(/Identitas Kedua Mempelai/i);

    // Langkah 1: Data Mempelai + Instagram (khusus PUSAKA)
    await user.type(
      screen.getByLabelText(/Nama Lengkap/i, { selector: "#cf-bride-full" }),
      "Sekar Ayu",
    );
    await user.type(
      screen.getByLabelText(/Nama Panggilan/i, { selector: "#cf-bride-nick" }),
      "Sekar",
    );
    await user.type(
      screen.getByLabelText(/Instagram Mempelai Wanita/i),
      "sekarayu",
    );
    await user.type(
      screen.getByLabelText(/Nama Lengkap/i, { selector: "#cf-groom-full" }),
      "Arya Wijaya",
    );
    await user.type(
      screen.getByLabelText(/Nama Panggilan/i, { selector: "#cf-groom-nick" }),
      "Arya",
    );
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 2: Informasi Keluarga & Urutan Anak
    await screen.findByText(/Orang Tua & Urutan Anak/i);
    await user.type(
      screen.getByLabelText(/Nama Ayah/i, { selector: "#cf-bride-father" }),
      "Bapak Darmawan",
    );
    await user.type(
      screen.getByLabelText(/Nama Ibu/i, { selector: "#cf-bride-mother" }),
      "Ibu Ratna",
    );
    await user.selectOptions(
      screen.getByLabelText(/Urutan Anak dalam Keluarga/i, {
        selector: "#family-bride-child-order",
      }),
      "second",
    );
    await user.selectOptions(
      screen.getByLabelText(/Urutan Anak dalam Keluarga/i, {
        selector: "#family-groom-child-order",
      }),
      "youngest",
    );

    expect(screen.getByText(/Putri kedua dari/i)).toBeInTheDocument();
    expect(screen.getByText(/Putra bungsu dari/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 3: Jadwal & Lokasi Acara
    await screen.findByText(/Rangkaian Acara Pernikahan/i);
    await user.type(
      screen.getByLabelText(/Tanggal Acara/i, { selector: "#cf-ev-date-akad" }),
      "2026-12-19",
    );
    await user.type(
      screen.getByLabelText(/Tanggal Acara/i, {
        selector: "#cf-ev-date-resepsi",
      }),
      "2026-12-19",
    );
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 4: Kisah Cinta & Konten
    await screen.findByText(/Cerita, Kutipan & Hadiah/i);
    await user.type(
      screen.getByLabelText(/Cerita Singkat Perjalanan Cinta/i),
      "Bertemu di Surakarta.",
    );
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 5: Galeri Foto
    await screen.findByText(/Unggah Foto Undangan/i);
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 6: Tambahan Tema (PUSAKA)
    await screen.findByText(/Batas RSVP & Detail Tema/i);
    await user.type(
      screen.getByLabelText(/Batas Waktu Konfirmasi Kehadiran/i),
      "10 Desember 2026",
    );
    await user.type(screen.getByLabelText(/Hashtag Pernikahan/i), "SekarArya");
    await user.type(
      screen.getByLabelText(/Salam Pembuka/i),
      "Rahayu · Assalamu'alaikum",
    );
    await user.click(screen.getByRole("button", { name: /Lanjutkan/i }));

    // Langkah 7: Konfirmasi & Kirim
    await screen.findByText(/Periksa Ringkasan Data/i);
    await user.click(
      screen.getByRole("checkbox", {
        name: /Saya memastikan seluruh data/i,
      }),
    );
    await user.click(
      screen.getByRole("button", { name: /Kirim Data Undangan/i }),
    );

    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
    const [, submittedPayload] = submitSpy.mock.calls[0];
    expect(submittedPayload.couple.bride_full_name).toBe("Sekar Ayu");
    expect(submittedPayload.invitation_content.family_info).toMatchObject({
      bride_gender: "female",
      bride_child_order: "second",
      bride_child_order_text: "Putri kedua dari",
      bride_instagram: "sekarayu",
      groom_gender: "male",
      groom_child_order: "youngest",
      groom_child_order_text: "Putra bungsu dari",
    });
    expect(submittedPayload.invitation_content.extras).toMatchObject({
      rsvp_deadline: "10 Desember 2026",
      hashtag: "SekarArya",
      intro_greeting: "Rahayu · Assalamu'alaikum",
    });
  });
});
