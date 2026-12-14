import { useState, type SVGProps } from "react";

export type GiftPaymentKind = "bank" | "ewallet";

const PROVIDER_LOGO_MAP: ReadonlyArray<{
  keywords: string[];
  src: string;
}> = [
  { keywords: ["bca", "bank central asia"], src: "/images/banks/bca.svg" },
  { keywords: ["mandiri"], src: "/images/banks/mandiri.svg" },
  { keywords: ["bri", "bank rakyat indonesia"], src: "/images/banks/bri.svg" },
  { keywords: ["bni", "bank negara indonesia"], src: "/images/banks/bni.svg" },
  { keywords: ["bsi", "bank syariah indonesia"], src: "/images/banks/bsi.svg" },
  { keywords: ["gopay", "go-pay"], src: "/images/banks/gopay.svg" },
  { keywords: ["ovo"], src: "/images/banks/ovo.svg" },
  { keywords: ["dana"], src: "/images/banks/dana.svg" },
  {
    keywords: ["shopeepay", "shopee pay", "spay"],
    src: "/images/banks/shopeepay.svg",
  },
  { keywords: ["linkaja", "link aja"], src: "/images/banks/linkaja.svg" },
];

export function resolveGiftProviderLogo(providerName?: string | null): string | null {
  const normalized = (providerName ?? "").trim().toLowerCase();
  if (!normalized) return null;
  const match = PROVIDER_LOGO_MAP.find((entry) =>
    entry.keywords.some((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(normalized);
    }),
  );
  return match?.src ?? null;
}

export function GiftProviderLogo({
  providerName,
}: {
  providerName?: string | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = resolveGiftProviderLogo(providerName);
  const isEwallet = detectGiftPaymentKind(providerName) === "ewallet";

  if (!logoSrc || imgFailed) {
    return isEwallet ? <WalletIcon /> : <BankIcon />;
  }

  return (
    <span
      style={{
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.94)",
        border: "1px solid rgba(40, 35, 31, 0.12)",
        borderRadius: "6px",
        display: "inline-flex",
        height: "28px",
        justifyContent: "center",
        padding: "3px 8px",
      }}
    >
      <img
        src={logoSrc}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        style={{
          display: "block",
          height: "18px",
          maxWidth: "76px",
          objectFit: "contain",
          width: "auto",
        }}
      />
    </span>
  );
}

const EWALLET_KEYWORDS = [
  "gopay",
  "go-pay",
  "ovo",
  "dana",
  "shopeepay",
  "shopee pay",
  "spay",
  "linkaja",
  "link aja",
  "isaku",
  "sakuku",
  "doku",
  "qris",
  "e-wallet",
  "ewallet",
];

/**
 * Mengidentifikasi jenis metode pembayaran hanya dari nama penyedia yang tersimpan
 * (tidak pernah menebak dari nomor rekening/telepon).
 */
export function detectGiftPaymentKind(providerName?: string | null): GiftPaymentKind {
  const normalized = (providerName ?? "").trim().toLowerCase();
  if (!normalized) return "bank";
  return EWALLET_KEYWORDS.some((kw) => normalized.includes(kw))
    ? "ewallet"
    : "bank";
}

export function BankIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width="18"
      height="18"
      {...props}
    >
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M4 10h16" />
      <path d="M6 10v8M10 10v8M14 10v8M18 10v8" />
      <path d="M3 18h18M2 21h20" />
    </svg>
  );
}

export function WalletIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width="18"
      height="18"
      {...props}
    >
      <path d="M4 7a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2" />
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M16 13.5h5v3h-5a1.5 1.5 0 0 1 0-3Z" />
    </svg>
  );
}

export function GiftBoxIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width="18"
      height="18"
      {...props}
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
      <path d="M12 8v13" />
      <path d="M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8Z" />
      <path d="M12 8h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8Z" />
    </svg>
  );
}
