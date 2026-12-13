import { describe, expect, it } from "vitest";
import {
  RESERVED_INVITATION_SLUGS,
  TEMPLATE_SLUGS,
  buildInvitationSlugSuggestion,
  slugifyText,
  validateInvitationSlug,
} from "./order";

describe("A. saran slug dari nama pasangan", () => {
  it("membuat slug dari nama panggilan", () => {
    expect(buildInvitationSlugSuggestion("Rina", "Dimas")).toBe("rina-dimas");
  });

  it("mengubah huruf besar, spasi, dan simbol menjadi huruf kecil dan tanda hubung", () => {
    expect(buildInvitationSlugSuggestion("Rina  Ayu!", "Dimas_Putra")).toBe(
      "rina-ayu-dimas-putra",
    );
  });

  it("menghapus aksen dan mengganti ampersand", () => {
    expect(slugifyText("Éla & Fajar")).toBe("ela-fajar");
  });

  it("tidak menyisakan tanda hubung di awal atau akhir", () => {
    expect(buildInvitationSlugSuggestion("--Rina--", "Dimas--")).toBe("rina-dimas");
  });

  it("memakai satu nama jika nama lainnya kosong", () => {
    expect(buildInvitationSlugSuggestion("Rina", "")).toBe("rina");
  });

  it("memotong hasil maksimal 60 karakter tanpa tanda hubung di ujung", () => {
    const result = buildInvitationSlugSuggestion("a".repeat(40), "b".repeat(40));
    expect(result.length).toBeLessThanOrEqual(60);
    expect(result.endsWith("-")).toBe(false);
  });
});

describe("A. validasi slug", () => {
  it("menerima slug valid", () => {
    expect(validateInvitationSlug("rina-dimas").valid).toBe(true);
    expect(validateInvitationSlug("rina-dimas-2027").valid).toBe(true);
  });

  it("menolak slug kurang dari 3 karakter", () => {
    expect(validateInvitationSlug("ab").valid).toBe(false);
    expect(validateInvitationSlug("").valid).toBe(false);
    expect(validateInvitationSlug("abc").valid).toBe(true);
  });

  it("menolak slug lebih dari 60 karakter", () => {
    expect(validateInvitationSlug("a".repeat(60)).valid).toBe(true);
    expect(validateInvitationSlug("a".repeat(61)).valid).toBe(false);
  });

  it.each([
    ["huruf besar", "Rina-Dimas"],
    ["spasi", "rina dimas"],
    ["garis bawah", "rina_dimas"],
    ["titik", "rina.dimas"],
    ["garis miring", "rina/dimas"],
    ["huruf beraksen", "rínà-dimas"],
    ["tanda hubung di awal", "-rina-dimas"],
    ["tanda hubung di akhir", "rina-dimas-"],
    ["tanda hubung ganda", "rina--dimas"],
  ])("menolak karakter tidak valid: %s", (_label, value) => {
    expect(validateInvitationSlug(value).valid).toBe(false);
  });

  it("menolak seluruh slug tema", () => {
    for (const slug of TEMPLATE_SLUGS) {
      const result = validateInvitationSlug(slug);
      expect(result.valid, slug).toBe(false);
    }
  });

  it("menolak seluruh slug sistem yang dicadangkan", () => {
    for (const slug of ["studio", "form", "admin", "api", "login", "assets", "demo"]) {
      expect(RESERVED_INVITATION_SLUGS).toContain(slug);
      expect(validateInvitationSlug(slug).valid, slug).toBe(false);
    }
  });
});
