import type { InvitationData } from "@temu-janji/shared";
import heroImage from "../../themes/aurelia/assets/aurelia-hero.webp";

export interface AureliaDemoData extends InvitationData {
  heroEyebrow: string;
  heroDayName: string;
  heroDateDisplay: string;
  heroImageUrl: string;
  heroImageAlt: string;
  closingImageUrl?: string;
  navMonogram: string;
  introIndex: string;
  introEyebrow: string;
  monogramLeft: string;
  monogramRight: string;
  coupleEyebrow: string;
  coupleTitleLead: string;
  coupleTitleEmphasis: string;
  coupleSubtitle: string;
  storyEyebrow: string;
  storyTitleLead: string;
  storyTitleEmphasis: string;
  detailsEyebrow: string;
  detailsTitleLead: string;
  detailsTitleEmphasis: string;
  detailsSubtitle: string;
  countdownEyebrow: string;
  countdownTitle: string;
  countdownDateLabel: string;
  galleryEyebrow: string;
  galleryTitleLead: string;
  galleryTitleEmphasis: string;
  gallerySubtitle: string;
  giftEyebrow: string;
  giftTitle: string;
  giftDescription: string;
  rsvpEyebrow: string;
  rsvpTitleLead: string;
  rsvpTitleEmphasis: string;
  wishesEyebrow: string;
  wishesTitleLead: string;
  wishesTitleEmphasis: string;
  wishesSubtitle: string;
  closingEyebrow: string;
  closingTitle: string;
  closingMessage: string;
  footerLabel: string;
}

/**
 * Data demo resmi untuk tema PRESTIGE — Luxury Classic (teknis: aurelia; Adrian & Aurelia).
 * Untuk membuat undangan klien baru dengan tema PRESTIGE, salin objek ini dan ubah nilainya.
 */
export const aureliaDemo: AureliaDemoData = {
  slug: "aurelia",
  templateId: "aurelia",
  eventDateIso: "2026-11-21T09:00:00+07:00",
  city: "Jakarta",

  // Hero
  heroEyebrow: "The Wedding Of",
  heroDayName: "Sabtu",
  heroDateDisplay: "21 · 11 · 2026",
  heroImageUrl: heroImage,
  heroImageAlt: "Adrian dan Aurelia dalam busana pernikahan",
  navMonogram: "A & A",

  // Pembukaan
  introIndex: "I",
  introEyebrow: "Dengan penuh sukacita",
  quote:
    "“Cinta bukan tentang saling memandang, melainkan memandang ke arah yang sama bersama-sama.”",
  introMessage:
    "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.",
  monogramLeft: "A",
  monogramRight: "A",

  // Mempelai
  coupleEyebrow: "The Bride & Groom",
  coupleTitleLead: "Dua hati,",
  coupleTitleEmphasis: "satu perjalanan",
  coupleSubtitle:
    "Berawal dari pertemuan sederhana, kami memilih untuk melangkah bersama dalam kasih dan komitmen.",
  bride: {
    shortName: "Aurelia",
    fullName: "Isabella",
    childOrder: "Putri pertama dari",
    parents: "Bapak Antonius Wijaya & Ibu Clara Eveline",
    instagram: "@aureliaisabella",
    photoUrl:
      "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=1200&q=88",
  },
  groom: {
    shortName: "Adrian",
    fullName: "Sebastian",
    childOrder: "Putra kedua dari",
    parents: "Bapak Hendrawan Gunadi & Ibu Maria Luciana",
    instagram: "@adriansebastian",
    photoUrl:
      "https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=1200&q=88",
  },

  // Kisah Cinta
  storyEyebrow: "Our Love Story",
  storyTitleLead: "Kisah yang membawa",
  storyTitleEmphasis: "kami pulang",
  story: [
    {
      year: "2019",
      title: "Pertemuan Pertama",
      description:
        "Sebuah perkenalan singkat di sore yang tenang menjadi awal dari percakapan-percakapan panjang.",
    },
    {
      year: "2021",
      title: "Menjalin Cerita",
      description:
        "Di antara jarak dan waktu, kami belajar bahwa cinta tumbuh melalui hal-hal kecil yang dijaga setiap hari.",
    },
    {
      year: "2025",
      title: "Satu Janji",
      description:
        "Di bawah langit senja Ubud, Adrian meminta Aurelia untuk berjalan bersamanya selamanya.",
    },
    {
      year: "2026",
      title: "Selamanya Dimulai",
      description:
        "Kini, di hadapan keluarga dan sahabat terkasih, kami akan mengucapkan janji suci.",
    },
  ],

  // Detail Acara
  detailsEyebrow: "Save the Date",
  detailsTitleLead: "Perayaan",
  detailsTitleEmphasis: "cinta kami",
  detailsSubtitle:
    "Merupakan kehormatan bagi kami untuk merayakan hari istimewa ini bersama Anda.",
  events: [
    {
      label: "Pemberkatan",
      title: "Holy Matrimony",
      dateText: "Sabtu, 21 November 2026",
      timeText: "09.00 — 10.30 WIB",
      venueName: "Gereja Katedral Jakarta",
      address: "Jl. Katedral No. 7B, Jakarta Pusat",
      mapsUrl: "https://maps.google.com",
    },
    {
      label: "Resepsi",
      title: "Wedding Reception",
      dateText: "Sabtu, 21 November 2026",
      timeText: "18.30 — 21.00 WIB",
      venueName: "The Langham Jakarta",
      address: "District 8, SCBD, Jakarta Selatan",
      mapsUrl: "https://maps.google.com",
    },
  ],

  // Hitung Mundur
  countdownEyebrow: "Menuju hari bahagia",
  countdownTitle: "Counting the moments",
  countdownDateLabel: "21 November 2026 · Jakarta",

  // Galeri
  galleryEyebrow: "Captured Moments",
  galleryTitleLead: "Dalam setiap bingkai,",
  galleryTitleEmphasis: "ada cerita",
  gallerySubtitle: "Seberkas kenangan dari perjalanan yang ingin selalu kami simpan.",
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=88",
      alt: "Momen pernikahan di taman",
      caption: "Forever, in this moment",
    },
    {
      src: "https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1000&q=88",
      alt: "Detail gaun pengantin",
    },
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1100&q=88",
      alt: "Pasangan pengantin berjalan bersama",
    },
    {
      src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=88",
      alt: "Perayaan pernikahan yang hangat",
    },
  ],

  // Hadiah Digital
  giftEyebrow: "Wedding Gift",
  giftTitle: "Tanda kasih",
  giftDescription:
    "Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami. Namun, jika berkenan memberikan tanda kasih, dapat disampaikan melalui:",
  gift: {
    bankName: "BCA",
    accountNumber: "1234 5678 90",
    accountHolder: "a.n. Aurelia Isabella",
  },

  // RSVP & Ucapan
  rsvpEyebrow: "Répondez s’il vous plaît",
  rsvpTitleLead: "Konfirmasi",
  rsvpTitleEmphasis: "kehadiran",
  rsvpDeadline: "7 November 2026",
  wishesEyebrow: "Prayers & Wishes",
  wishesTitleLead: "Doa yang",
  wishesTitleEmphasis: "menghangatkan",
  wishesSubtitle: "Bagikan doa dan harapan terbaik Anda untuk mengiringi awal perjalanan kami.",
  initialWishes: [
    {
      name: "Nadia & Keluarga",
      message:
        "Selamat menempuh hidup baru. Semoga cinta kalian selalu bertumbuh dan rumah tangga ini dipenuhi keberkahan.",
    },
    {
      name: "Rafael",
      message:
        "Turut berbahagia untuk dua insan yang luar biasa. Langgeng, bahagia, dan selalu saling menemukan rumah.",
    },
  ],

  // Penutup
  closingEyebrow: "Dengan segenap hati",
  closingTitle: "Terima kasih",
  closingMessage:
    "Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir dan menjadi bagian dari kisah yang akan selalu kami kenang.",
  footerLabel: "PRESTIGE Wedding Invitation",
  musicUrl: "/audio/classic-strings.mp3",
};
