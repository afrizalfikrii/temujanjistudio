import { describe, expect, it } from "vitest";
import {
  buildChildOrderLabel,
  buildInstagramProfileUrl,
  getThemeFieldSupport,
  normalizeInstagramHandle,
} from "@temu-janji/shared";

describe("familyOrder shared helpers", () => {
  it("menghasilkan teks urutan anak otomatis untuk putra dan putri", () => {
    expect(buildChildOrderLabel("male", "first")).toBe("Putra pertama dari");
    expect(buildChildOrderLabel("female", "second")).toBe("Putri kedua dari");
    expect(buildChildOrderLabel("male", "third")).toBe("Putra ketiga dari");
    expect(buildChildOrderLabel("female", "fourth")).toBe("Putri keempat dari");
    expect(buildChildOrderLabel("male", "fifth")).toBe("Putra kelima dari");
    expect(buildChildOrderLabel("female", "youngest")).toBe("Putri bungsu dari");
    expect(buildChildOrderLabel("male", "only")).toBe("Putra tunggal dari");
  });

  it("mendukung opsi tidak ditampilkan, tulis sendiri, dan fallback null", () => {
    expect(buildChildOrderLabel("female", "hidden")).toBe("");
    expect(
      buildChildOrderLabel("female", "custom", "  Putri pambarep dari "),
    ).toBe("Putri pambarep dari");
    expect(buildChildOrderLabel("male", null)).toBeNull();
    expect(buildChildOrderLabel("female", undefined)).toBeNull();
  });

  it("menormalisasi handle atau URL Instagram dengan benar", () => {
    expect(normalizeInstagramHandle("nadiraputri")).toBe("@nadiraputri");
    expect(normalizeInstagramHandle("@nadiraputri")).toBe("@nadiraputri");
    expect(
      normalizeInstagramHandle("https://www.instagram.com/nadiraputri/?igsh=1"),
    ).toBe("@nadiraputri");
    expect(normalizeInstagramHandle("   ")).toBeUndefined();
  });

  it("membentuk URL profil Instagram yang valid dengan atau tanpa @ dan mengabaikan yang kosong/tidak valid", () => {
    expect(buildInstagramProfileUrl("nadiraputri")).toBe(
      "https://instagram.com/nadiraputri",
    );
    expect(buildInstagramProfileUrl("@fajar.pratama")).toBe(
      "https://instagram.com/fajar.pratama",
    );
    expect(buildInstagramProfileUrl("")).toBeNull();
    expect(buildInstagramProfileUrl("   ")).toBeNull();
    expect(buildInstagramProfileUrl("invalid handle!")).toBeNull();
    expect(buildInstagramProfileUrl("@aurelia")).not.toBe(
      buildInstagramProfileUrl("@adrian"),
    );
  });

  it("mengembalikan dukungan field khusus tema dengan tepat", () => {
    expect(getThemeFieldSupport("classique")).toEqual({
      supportsInstagram: false,
      supportsHashtag: true,
      supportsPusakaIntro: false,
    });
    expect(getThemeFieldSupport("prestige")).toEqual({
      supportsInstagram: true,
      supportsHashtag: false,
      supportsPusakaIntro: false,
    });
    expect(getThemeFieldSupport("pusaka")).toEqual({
      supportsInstagram: true,
      supportsHashtag: true,
      supportsPusakaIntro: true,
    });
    expect(getThemeFieldSupport("verdant")).toEqual({
      supportsInstagram: false,
      supportsHashtag: false,
      supportsPusakaIntro: false,
    });
  });
});
