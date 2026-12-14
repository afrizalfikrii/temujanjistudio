import type { InvitationData } from "@temu-janji/shared";
import gardenImage from "../../themes/modern-classic/assets/garden.webp";
import heroImage from "../../themes/modern-classic/assets/hero.webp";
import portraitImage from "../../themes/modern-classic/assets/portrait.webp";

export interface ModernClassicDemoData extends InvitationData {
  openingLabel: string;
  openingDateLabel: string;
  openingDateNumeric: string;
  heroEyebrow: string;
  heroDayName: string;
  heroShortDate: string;
  introNumber: string;
  introEyebrow: string;
  introTitleLead: string;
  introTitleEmphasis: string;
  coupleSinceLabel: string;
  storyEyebrow: string;
  storyTitleLead: string;
  storyTitleEmphasis: string;
  storyImageUrl: string;
  storyImageAlt: string;
  eventDayTitle: string;
  eventYearWords: string;
  galleryNumber: string;
  galleryEyebrow: string;
  galleryTitleLead: string;
  galleryTitleEmphasis: string;
  galleryQuote: string;
  giftDescription: string;
  rsvpTitleLead: string;
  rsvpTitleEmphasis: string;
  closingMessage: string;
  footerText: string;
  hashtag: string;
  heroPhotoUrl: string;
  heroPhotoAlt: string;
  closingPhotoUrl: string;
  closingPhotoAlt: string;
}

/**
 * Data demo resmi untuk tema CLASSIQUE — Modern Classic (teknis: modern-classic; Aruna & Banyu).
 * Untuk membuat undangan klien baru dengan tema CLASSIQUE, salin objek ini dan ubah nilainya.
 */
export const modernClassicDemo: ModernClassicDemoData = {
  slug: "modern-classic",
  templateId: "modern-classic",
  eventDateIso: "2026-08-22T08:00:00+07:00",
  city: "Yogyakarta",

  // Sampul & Hero
  openingLabel: "The Wedding Of",
  openingDateLabel: "Dua puluh dua Agustus",
  openingDateNumeric: "22 · 08 · 2026",
  heroEyebrow: "Dengan bahagia kami mengundang Anda",
  heroDayName: "Sabtu",
  heroShortDate: "22 · 08 · 26",
  heroPhotoUrl: heroImage,
  heroPhotoAlt: "Aruna dan Banyu di taman yang bermandikan cahaya",

  // Pembukaan
  introNumber: "01",
  introEyebrow: "Sebuah babak baru",
  introTitleLead: "Dua jiwa,",
  introTitleEmphasis: "satu janji yang tulus.",
  quote: "Dua jiwa, satu janji yang tulus.",
  introMessage:
    "Dengan penuh syukur atas setiap langkah yang membawa kami sampai di sini, kami mengundang Anda untuk menjadi bagian dari awal perjalanan kami—sebuah perayaan hangat tentang cinta, keluarga, dan masa depan yang akan kami jalani bersama.",

  // Mempelai
  coupleSinceLabel: "Sejak MMXXI",
  bride: {
    shortName: "Aruna",
    fullName: "Pramesti",
    childOrder: "Putri pertama dari",
    parents: "Bapak Dr. Hendra Prakoso & Ibu Larasati",
    photoUrl: portraitImage,
  },
  groom: {
    shortName: "Banyu",
    fullName: "Wicaksana",
    childOrder: "Putra pertama dari",
    parents: "Bapak Aditya Wicaksana & Ibu Ratih",
    photoUrl: portraitImage,
  },

  // Kisah Cinta
  storyEyebrow: "Our Love Story",
  storyTitleLead: "Terukir dalam",
  storyTitleEmphasis: "momen paling sederhana",
  storyImageUrl: gardenImage,
  storyImageAlt: "Aruna dan Banyu berjalan di taman bersejarah",
  story: [
    {
      year: "2019",
      title: "Awal perjumpaan",
      description:
        "Kami bertemu di tengah hujan, di sebuah toko buku kecil di Yogyakarta. Bermula dari payung yang dipinjamkan, percakapan kami pun berlanjut begitu panjang.",
    },
    {
      year: "2022",
      title: "Menemukan jalan pulang",
      description:
        "Di antara kota-kota baru, panggilan setiap Minggu, dan secangkir teh yang akrab, kami memahami bahwa rumah adalah tempat kami berada bersama.",
    },
    {
      year: "2025",
      title: "Janji untuk selamanya",
      description:
        "Di taman tempat keluarga kami pertama kali bertemu, Banyu mengucap sebuah tanya—dan Aruna menjawabnya dengan satu kata paling mudah: ya.",
    },
  ],

  // Detail Acara
  eventDayTitle: "22 Agustus",
  eventYearWords: "Dua ribu dua puluh enam",
  events: [
    {
      label: "01 / Akad",
      title: "Akad Nikah",
      dateText: "Sabtu, 22 Agustus 2026",
      timeText: "08.00 — 10.00 WIB",
      venueName: "Pendopo Royal Ambarrukmo",
      address: "Jl. Laksda Adisucipto No. 81, Yogyakarta",
      mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
    },
    {
      label: "02 / Resepsi",
      title: "Resepsi Pernikahan",
      dateText: "Sabtu, 22 Agustus 2026",
      timeText: "11.00 — 14.00 WIB",
      venueName: "Kasultanan Ballroom",
      address: "Royal Ambarrukmo, Yogyakarta",
      mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
    },
  ],

  // Galeri
  galleryNumber: "06",
  galleryEyebrow: "Potret perjalanan kami",
  galleryTitleLead: "Dalam setiap bingkai,",
  galleryTitleEmphasis: "tersimpan selamanya",
  gallery: [
    {
      src: portraitImage,
      alt: "Potret mempelai wanita",
      caption: "Kasih yang teduh",
    },
    {
      src: gardenImage,
      alt: "Berjalan bersama di taman",
      caption: "Yogyakarta · 2025",
    },
    {
      src: heroImage,
      alt: "Aruna dan Banyu bersama",
    },
  ],
  galleryQuote: "“Dan tiba-tiba, setiap lagu cinta bercerita tentangmu.”",

  // Hadiah Digital
  giftDescription:
    "Doa restu dan kehadiran Anda merupakan kebahagiaan yang sangat berarti. Apabila Anda berkenan memberikan tanda kasih, kami akan menerimanya dengan penuh syukur.",
  gift: {
    bankName: "Bank Central Asia",
    accountNumber: "0140 802 198",
    accountHolder: "Aruna Pramesti",
  },

  // RSVP & Ucapan
  rsvpTitleLead: "Bersediakah Anda",
  rsvpTitleEmphasis: "hadir di hari bahagia kami?",
  rsvpDeadline: "1 Agustus 2026",
  initialWishes: [
    {
      name: "Adelia & Bima",
      message:
        "Semoga rumah kalian selalu dipenuhi kelembutan, tawa, dan cinta yang tumbuh di setiap musim.",
    },
    {
      name: "Nadia",
      message:
        "Selamat menempuh hidup baru. Semoga kebahagiaan dan ketenteraman selalu menyertai kalian berdua.",
    },
  ],

  // Penutup
  closingMessage:
    "Merupakan kebahagiaan bagi kami untuk memulai lembaran baru ini bersama orang-orang terkasih.",
  closingPhotoUrl: gardenImage,
  closingPhotoAlt: "Aruna dan Banyu berjalan bersama",
  footerText: "Dirangkai dengan cinta di Yogyakarta",
  hashtag: "#ARUNABANYU",
  musicUrl: "/audio/classic-strings.mp3",
};
