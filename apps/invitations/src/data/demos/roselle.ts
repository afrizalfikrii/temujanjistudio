import type { InvitationData } from "@temu-janji/shared";
import roselleHeroImage from "../../themes/roselle/assets/roselle-hero.webp";

export interface RoselleDemoData extends InvitationData {
  heroMark: string;
  heroEyebrow: string;
  heroDateText: string;
  heroImageUrl: string;
  heroImageAlt: string;
  closingImageUrl?: string;
  introDayNumber: string;
  introMonthYear: string;
  introEyebrow: string;
  introTitle: string;
  coupleEyebrow: string;
  coupleHeadingLine1: string;
  coupleHeadingLine2: string;
  storyEyebrow: string;
  storyTitleLine1: string;
  storyTitleEmphasis: string;
  storySubtitle: string;
  storyFinaleLocationDate: string;
  storyFinaleQuote: string;
  detailsEyebrow: string;
  detailsTitleLine1: string;
  detailsTitleLine2: string;
  countdownEyebrow: string;
  countdownTitleLead: string;
  countdownTitleEmphasis: string;
  countdownNote: string;
  galleryEyebrow: string;
  galleryTitleLine1: string;
  galleryTitleLine2: string;
  galleryQuoteLine1: string;
  galleryQuoteLine2: string;
  giftEyebrow: string;
  giftTitleLine1: string;
  giftTitleLine2: string;
  giftDescription: string;
  rsvpEyebrow: string;
  rsvpTitleLine1: string;
  rsvpTitleLine2: string;
  wishesEyebrow: string;
  wishesTitle: string;
  wishesSubtitle: string;
  closingEyebrow: string;
  closingMessage: string;
  closingDateDisplay: string;
  footerLabel: string;
}

/**
 * Data demo resmi untuk tema TENDRE — Korean Romance (teknis: roselle; Minho & Roselle).
 * Untuk membuat undangan klien baru dengan tema TENDRE, salin objek ini dan ubah nilainya.
 */
export const roselleDemo: RoselleDemoData = {
  slug: "roselle",
  templateId: "roselle",
  eventDateIso: "2026-10-18T08:00:00+07:00",
  city: "Jakarta",

  // Hero
  heroMark: "M · R",
  heroEyebrow: "The Wedding of",
  heroDateText: "Minggu · 18 Oktober 2026",
  heroImageUrl: roselleHeroImage,
  heroImageAlt: "Minho dan Roselle di studio bernuansa ivory",

  // Introduction
  introDayNumber: "18",
  introMonthYear: "10 / 26",
  introEyebrow: "Dengan penuh sukacita",
  introTitle: "Dear, our dearest",
  introMessage:
    "Di antara begitu banyak pertemuan dalam hidup, kami bersyukur telah menemukan rumah di dalam satu sama lain. Dengan hati yang hangat, kami mengundang Anda untuk hadir dan menjadi saksi awal perjalanan kami.",
  quote:
    "“Bersamamu, hari-hari biasa terasa seperti sesuatu yang ingin dikenang selamanya.”",

  // Couple
  coupleEyebrow: "The two of us",
  coupleHeadingLine1: "Dipertemukan oleh waktu,",
  coupleHeadingLine2: "dipersatukan oleh cinta.",
  bride: {
    shortName: "Roselle",
    fullName: "Adeline",
    childOrder: "Putri pertama dari",
    parents: "Bapak Adrian Wijaya & Ibu Marceline Hartono",
    photoUrl:
      "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=1200&q=88",
  },
  groom: {
    shortName: "Minho",
    fullName: "Park",
    childOrder: "Putra kedua dari",
    parents: "Bapak Joon Park & Ibu Hana Kim",
    photoUrl:
      "https://images.unsplash.com/photo-1555069519-127aadedf1ee?auto=format&fit=crop&w=1200&q=88",
  },

  // Love Story (Chapter I, II, III)
  storyEyebrow: "Our Love Story",
  storyTitleLine1: "A quiet kind",
  storyTitleEmphasis: "forever",
  storySubtitle: "Catatan kecil dari perjalanan yang membawa kami ke hari ini.",
  story: [
    {
      year: "APRIL · 2021",
      label: "I",
      title: "Pertemuan yang sederhana",
      description:
        "Sebuah sore, dua cangkir kopi, dan percakapan yang ternyata tidak pernah benar-benar berakhir.",
      photoUrl:
        "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1400&q=88",
    },
    {
      year: "DECEMBER · 2023",
      label: "II",
      title: "Kota-kota yang kita lewati",
      description:
        "Kami belajar bahwa rumah bukan selalu sebuah tempat—kadang, ia adalah seseorang yang berjalan di sisi kita.",
      photoUrl:
        "https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1400&q=88",
    },
  ],
  storyFinaleLocationDate: "Seoul · 12 May 2025",
  storyFinaleQuote: "She said, “yes.”",

  // Wedding Details
  detailsEyebrow: "Wedding Details",
  detailsTitleLine1: "Sebuah hari untuk",
  detailsTitleLine2: "kita kenang.",
  events: [
    {
      label: "akad nikah",
      title: "Minggu\n18 Oktober 2026",
      dateText: "Minggu, 18 Oktober 2026",
      timeText: "08.00 — 10.00 WIB",
      venueName: "The Langham Jakarta",
      address: "District 8, SCBD Lot 28\nJakarta Selatan",
      mapsUrl: "https://maps.google.com/",
    },
    {
      label: "resepsi",
      title: "Minggu\n18 Oktober 2026",
      dateText: "Minggu, 18 Oktober 2026",
      timeText: "18.30 — 21.00 WIB",
      venueName: "The Langham Jakarta",
      address: "Ballroom, Level 6\nJakarta Selatan",
      mapsUrl: "https://maps.google.com/",
    },
  ],

  // Countdown
  countdownEyebrow: "Save the date",
  countdownTitleLead: "Counting down to",
  countdownTitleEmphasis: "our day",
  countdownNote: "18 · 10 · 2026 — Jakarta",

  // Gallery
  galleryEyebrow: "Scenes of us",
  galleryTitleLine1: "In every frame,",
  galleryTitleLine2: "a little piece of home.",
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=90",
      alt: "Momen pernikahan yang hangat",
      caption: "One fine afternoon — Seoul, 2025",
    },
    {
      src: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1200&q=88",
      alt: "Detail pasangan pengantin",
    },
    {
      src: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=88",
      alt: "Cincin pernikahan",
    },
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=88",
      alt: "Perayaan pernikahan",
      caption: "Love, softly documented",
    },
  ],
  galleryQuoteLine1: "“It has always",
  galleryQuoteLine2: "been you.”",

  // Wedding Gift
  giftEyebrow: "Wedding Gift",
  giftTitleLine1: "Your presence",
  giftTitleLine2: "is our present.",
  giftDescription:
    "Kehadiran dan doa Anda adalah hadiah terindah bagi kami. Namun jika Anda ingin mengirimkan tanda kasih, dapat melalui rekening berikut.",
  gift: {
    bankName: "BCA",
    accountNumber: "1234 5678 90",
    accountHolder: "a.n. Roselle Adeline",
  },

  // RSVP & Wishes
  rsvpEyebrow: "Kindly respond",
  rsvpTitleLine1: "Will you be",
  rsvpTitleLine2: "joining us?",
  rsvpDeadline: "5 Oktober 2026",
  wishesEyebrow: "Notes for us",
  wishesTitle: "Doa & ucapan",
  wishesSubtitle: "Tinggalkan sepenggal doa untuk perjalanan baru kami.",
  initialWishes: [
    {
      name: "Nadia & Reza",
      message:
        "Selamat menempuh hidup baru. Semoga rumah kalian selalu menjadi tempat paling hangat untuk pulang.",
    },
    {
      name: "Auntie Mira",
      message:
        "Bahagia selalu, Minho dan Roselle. Semoga cinta kalian tumbuh lembut dalam setiap musim.",
    },
  ],

  // Closing
  closingEyebrow: "With love",
  closingMessage:
    "Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir, berbagi hangat, dan menjadi bagian dari awal cerita ini.",
  closingDateDisplay: "18 · 10 · 2026",
  footerLabel: "TENDRE Wedding Invitation",
  musicUrl: "/audio/romantic-piano.mp3",
};
