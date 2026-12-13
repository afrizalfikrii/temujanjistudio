/**
 * Data daftar paket dan harga undangan digital Temu Janji Studio.
 */

export interface PricingPlan {
  name: string;
  subtitle: string;
  price: string;
  priceNote: string;
  features: string[];
  featured?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: "Basic",
    subtitle: "The Essential",
    price: "Rp 79.000",
    priceNote: "Harga promo awal (normal Rp 99.000) · konfirmasi via WhatsApp",
    features: [
      "Template siap pakai",
      "Nama & informasi pasangan",
      "Detail acara",
      "Galeri",
      "Tautan Google Maps",
    ],
  },
  {
    name: "Premium",
    subtitle: "The Signature",
    price: "Rp 129.000",
    priceNote: "Harga promo awal (normal Rp 149.000) · paling diminati",
    features: [
      "Cakupan paket Basic",
      "Hadiah digital & alamat kirim kado",
      "RSVP & Ucapan tamu",
      "Portal khusus mempelai",
      "Musik latar pilihan",
      "Countdown timer",
    ],
    featured: true,
  },
  {
    name: "Exclusive",
    subtitle: "The Bespoke",
    price: "Rp 219.000",
    priceNote: "Harga promo awal (normal Rp 249.000) · konfirmasi via WhatsApp",
    features: [
      "Cakupan paket Premium",
      "Personalisasi tambahan",
      "Prioritas revisi",
      "Kustomisasi desain tambahan",
    ],
  },
];
