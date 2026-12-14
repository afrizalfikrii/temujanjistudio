import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { InvitationLivePreview } from "./InvitationLivePreview";

describe("InvitationLivePreview", () => {
  const baseGift = {
    bankName: "",
    accountNumber: "",
    accountHolder: "",
    giftAddress: "",
    giftMapsUrl: "",
  };

  it("menampilkan data keluarga, urutan anak, Instagram, RSVP, hashtag, dan field PUSAKA tanpa field kosong", () => {
    render(
      <InvitationLivePreview
        order={{
          id: "order-1",
          order_code: "TJ-001",
          customer_name: "Sekar & Arya",
          customer_whatsapp: "08123456789",
          template_slug: "pusaka",
          order_status: "in_progress",
          payment_status: "paid",
          invitation_slug: null,
          internal_notes: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        }}
        couple={{
          id: "c-1",
          order_id: "order-1",
          bride_full_name: "Sekar Ayu",
          bride_nickname: "Sekar",
          bride_father_name: "Bapak Darmawan",
          bride_mother_name: "Ibu Ratna",
          groom_full_name: "Arya Wijaya",
          groom_nickname: "Arya",
          groom_father_name: "Bapak Bambang",
          groom_mother_name: "Ibu Sri",
          story: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        }}
        openingText="Dengan penuh syukur"
        quoteText="Tresna kang tulus"
        closingText="Terima kasih"
        storyItems={[]}
        familyInfo={{
          bride_gender: "female",
          bride_child_order: "second",
          bride_instagram: "sekarayu",
          groom_gender: "male",
          groom_child_order: "youngest",
          groom_instagram: "@aryawijaya",
        }}
        extras={{
          rsvp_deadline: "10 Desember 2026",
          hashtag: "#SEKARARYA",
          intro_greeting: "Rahayu · Assalamu'alaikum",
          intro_quote_translation: "Cinta yang tulus",
        }}
        features={{
          showCountdown: true,
          showGift: false,
          showRsvp: true,
          showWishes: true,
        }}
        musicTrack=""
        gift={baseGift}
      />,
    );

    expect(screen.getByText("Sekar Ayu")).toBeInTheDocument();
    expect(screen.getByText("Arya Wijaya")).toBeInTheDocument();
    expect(screen.getByText("Putri kedua dari")).toBeInTheDocument();
    expect(screen.getByText("Putra bungsu dari")).toBeInTheDocument();
    expect(screen.getByText("Bapak Darmawan & Ibu Ratna")).toBeInTheDocument();
    expect(screen.getByText("@sekarayu")).toBeInTheDocument();
    expect(screen.getByText("@aryawijaya")).toBeInTheDocument();
    expect(screen.getByText("10 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("#SEKARARYA")).toBeInTheDocument();
    expect(screen.getByText("Rahayu · Assalamu'alaikum")).toBeInTheDocument();
    expect(screen.getByText("Cinta yang tulus")).toBeInTheDocument();
  });

  it("menyembunyikan field khusus tema bila tema tidak mendukung dan tidak menampilkan undefined", () => {
    const { container } = render(
      <InvitationLivePreview
        order={{
          id: "order-2",
          order_code: "TJ-002",
          customer_name: "Elora & Raka",
          customer_whatsapp: "08123456789",
          template_slug: "verdant",
          order_status: "in_progress",
          payment_status: "paid",
          invitation_slug: null,
          internal_notes: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        }}
        couple={null}
        openingText=""
        quoteText=""
        closingText=""
        storyItems={[]}
        familyInfo={{
          bride_instagram: "@elora",
        }}
        extras={{
          hashtag: "#ELORARAKA",
          intro_greeting: "Rahayu",
        }}
        features={{
          showCountdown: true,
          showGift: false,
          showRsvp: true,
          showWishes: true,
        }}
        musicTrack=""
        gift={baseGift}
      />,
    );

    expect(screen.queryByText("@elora")).not.toBeInTheDocument();
    expect(screen.queryByText("#ELORARAKA")).not.toBeInTheDocument();
    expect(screen.queryByText("Rahayu")).not.toBeInTheDocument();
    expect(container.textContent).not.toContain("undefined");
  });
});
