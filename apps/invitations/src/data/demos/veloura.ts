import type { InvitationData } from "@temu-janji/shared";
import velouraHeroImage from "../../themes/veloura/assets/veloura-hero.webp";

export interface VelouraDemoData extends InvitationData {
  heroIssueLabel: string;
  heroVolumeLabel: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroImageCredit: string;
  heroEyebrow: string;
  heroDayName: string;
  heroDateDisplay: string;
  introIndex: string;
  introEyebrow: string;
  introTitleLine1: string;
  introTitleLead: string;
  introTitleEmphasis: string;
  introSignoff: string;
  coupleEyebrow: string;
  coupleTitle: string;
  storyEyebrow: string;
  storyTitleLine1: string;
  storyTitleEmphasis: string;
  storyImageUrl: string;
  storyImageAlt: string;
  detailsEyebrow: string;
  detailsTitleLine1: string;
  detailsTitleLine2: string;
  detailsDateLabel: string;
  countdownEyebrow: string;
  galleryEyebrow: string;
  galleryTitleLine1: string;
  galleryTitleEmphasis: string;
  galleryQuote: string;
  giftEyebrow: string;
  giftTitleLine1: string;
  giftTitleEmphasis: string;
  giftDescription: string;
  rsvpEyebrow: string;
  rsvpTitleLine1: string;
  rsvpTitleLead: string;
  rsvpTitleEmphasis: string;
  wishesEyebrow: string;
  wishesTitleLine1: string;
  wishesTitleEmphasis: string;
  closingTopQuote: string;
  closingDateDisplay: string;
  closingMessage: string;
  closingImageUrl: string;
  closingImageAlt: string;
}

/**
 * Data demo resmi untuk tema MONOGRAPH — Modern Editorial (teknis: veloura; Arkan & Veloura).
 * Untuk membuat undangan klien baru dengan tema MONOGRAPH, salin objek ini dan ubah nilainya.
 */
export const velouraDemo: VelouraDemoData = {
  slug: "veloura",
  templateId: "veloura",
  eventDateIso: "2027-08-08T08:00:00+07:00",
  city: "Jakarta",

  // Hero
  heroIssueLabel: "THE WEDDING ISSUE",
  heroVolumeLabel: "VOL. 08 — 08.27",
  heroImageUrl: velouraHeroImage,
  heroImageAlt: "Arkan dan Veloura dalam potret editorial",
  heroImageCredit: "A LOVE, DOCUMENTED / JAKARTA",
  heroEyebrow: "THE WEDDING OF",
  heroDayName: "MINGGU",
  heroDateDisplay: "08.08.2027",

  // Intro
  introIndex: "01 / A NOTE",
  introEyebrow: "DEAR FAMILY & FRIENDS",
  introTitleLine1: "Dua jiwa,",
  introTitleLead: "satu",
  introTitleEmphasis: "tujuan.",
  quote:
    "“Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu agar kamu merasa tenteram kepadanya.”",
  introMessage:
    "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menjadi bagian dari hari ketika kami memulai perjalanan seumur hidup.",
  introSignoff: "— ARKAN & VELOURA",

  // Couple
  coupleEyebrow: "02 / THE TWO OF US",
  coupleTitle: "Meet the couple",
  bride: {
    shortName: "Veloura",
    fullName: "Anindya",
    childOrder: "PUTRI DARI",
    parents: "Bapak Aditya Pranawa & Ibu Melati Kusuma",
    instagram: "@VELOURAANINDYA ↗",
    photoUrl:
      "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=1200&q=85",
  },
  groom: {
    shortName: "Arkan",
    fullName: "Mahendra",
    childOrder: "PUTRA DARI",
    parents: "Bapak Surya Mahendra & Ibu Ratih Wulandari",
    instagram: "@ARKANMAHENDRA ↗",
    photoUrl:
      "https://images.unsplash.com/photo-1555069519-127aadedf1ee?auto=format&fit=crop&w=1200&q=85",
  },

  // Story
  storyEyebrow: "03 / OUR STORY",
  storyTitleLine1: "A chronology",
  storyTitleEmphasis: "us.",
  storyImageUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85",
  storyImageAlt: "Kenangan perjalanan Arkan dan Veloura",
  story: [
    {
      year: "2019",
      title: "PERTEMUAN",
      description:
        "Sebuah perkenalan sederhana di sudut kota yang tak pernah kami duga akan mengubah segalanya.",
    },
    {
      year: "2022",
      title: "THE YES",
      description:
        "Di bawah langit Yogyakarta, kami memilih untuk berjalan ke arah yang sama.",
    },
    {
      year: "2026",
      title: "LAMARAN",
      description:
        "Disaksikan keluarga terdekat, sebuah janji baru diucapkan dengan penuh keyakinan.",
    },
    {
      year: "2027",
      title: "FOREVER",
      description:
        "Kini, kami siap menulis halaman berikutnya—bersama, untuk selamanya.",
    },
  ],

  // Details
  detailsEyebrow: "04 / SAVE THE DATE",
  detailsTitleLine1: "The",
  detailsTitleLine2: "Details",
  detailsDateLabel: "JAKARTA, INDONESIA\n08 AGUSTUS 2027",
  events: [
    {
      label: "I",
      title: "Akad Nikah",
      dateText: "MINGGU / 08.08.2027",
      timeText: "08.00 — 10.00 WIB",
      venueName: "The Dharmawangsa Jakarta",
      address: "Jl. Brawijaya Raya No. 26, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=The+Dharmawangsa+Jakarta",
    },
    {
      label: "II",
      title: "Resepsi",
      dateText: "MINGGU / 08.08.2027",
      timeText: "18.30 — 21.00 WIB",
      venueName: "The Grand Ballroom",
      address: "Jl. Brawijaya Raya No. 26, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=The+Dharmawangsa+Jakarta",
    },
  ],

  // Countdown
  countdownEyebrow: "COUNTING DOWN TO FOREVER",

  // Gallery
  galleryEyebrow: "05 / VISUAL DIARY",
  galleryTitleLine1: "Fragments",
  galleryTitleEmphasis: "love.",
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85",
      alt: "Momen romantis Arkan dan Veloura",
      caption: "01 — A QUIET PROMISE",
    },
    {
      src: velouraHeroImage,
      alt: "Potret hitam putih pasangan",
      caption: "02 — IN BETWEEN MOMENTS",
    },
    {
      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85",
      alt: "Detail busana pengantin",
      caption: "03 — THE BEGINNING",
    },
    {
      // URL detail asli (photo-1465495976277-4387d4b0e4a6) mengembalikan 404 dari Unsplash,
      // sehingga memakai foto perayaan asli milik Veloura dari bagian Story yang terverifikasi aktif.
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85",
      alt: "Detail perayaan pernikahan",
      caption: "04 — TENDER DETAILS",
    },
  ],
  galleryQuote: "“To love and to be loved is to feel the sun from both sides.”",

  // Gift
  giftEyebrow: "06 / WEDDING GIFT",
  giftTitleLine1: "A gesture",
  giftTitleEmphasis: "love.",
  giftDescription:
    "Kehadiran dan doa Anda adalah hadiah terindah bagi kami. Namun jika ingin memberikan tanda kasih, dapat disampaikan melalui:",
  gift: {
    bankName: "BANK CENTRAL ASIA",
    accountNumber: "1234 5678 90",
    accountHolder: "A/N VELOURA ANINDYA",
  },

  // RSVP & Wishes
  rsvpEyebrow: "07 / RÉPONDEZ S’IL VOUS PLAÎT",
  rsvpTitleLine1: "Will you",
  rsvpTitleLead: "join",
  rsvpTitleEmphasis: "us?",
  rsvpDeadline: "20 Juli 2027",
  wishesEyebrow: "08 / NOTES FOR US",
  wishesTitleLine1: "Words",
  wishesTitleEmphasis: "forever.",
  initialWishes: [
    {
      name: "Nadia & Raka",
      message:
        "Selamat menempuh babak baru. Semoga rumah yang kalian bangun selalu dipenuhi tawa, ketenangan, dan cinta.",
    },
    {
      name: "Alya Putri",
      message:
        "Turut berbahagia untuk kalian berdua. Semoga segala langkah selalu beriringan dalam kebaikan.",
    },
  ],

  // Closing
  closingTopQuote: "TOGETHER IS A BEAUTIFUL PLACE TO BE",
  closingDateDisplay: "08 — 08 — 2027",
  closingMessage: "Terima kasih telah menjadi bagian dari perjalanan kami.",
  closingImageUrl:
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=90",
  closingImageAlt: "Arkan dan Veloura berjalan bersama",
  musicUrl: "/audio/romantic-piano.mp3",
};
