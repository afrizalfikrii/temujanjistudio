import type { InvitationData } from "@temu-janji/shared";
import eloraHeroImage from "../../themes/elora/assets/elora-hero.webp";

export interface EloraDemoData extends InvitationData {
  heroEyebrow: string;
  heroDateText: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroDateParts: [string, string, string];
  verticalNote: string;
  introEyebrow: string;
  coupleEyebrow: string;
  coupleTitleLine1: string;
  coupleTitleLine2: string;
  storyEyebrow: string;
  storyIntro: string;
  storyTitleLine1: string;
  storyTitleLine2: string;
  detailsEyebrow: string;
  detailsTitle: string;
  detailsIntro: string;
  countdownEyebrow: string;
  countdownTitle: string;
  countdownImageUrl: string;
  countdownImageAlt: string;
  galleryEyebrow: string;
  galleryIntro: string;
  galleryTitleLine1: string;
  galleryTitleLine2: string;
  giftEyebrow: string;
  giftTitle: string;
  giftDescription: string;
  bankCardType: string;
  rsvpEyebrow: string;
  rsvpTitle: string;
  wishesEyebrow: string;
  wishesIntro: string;
  wishesTitleLine1: string;
  wishesTitleLine2: string;
  closingEyebrow: string;
  closingMessage: string;
  closingDateDisplay: string;
  closingImageUrl: string;
  closingImageAlt: string;
  footerMonogram: string;
  footerText: string;
}

/**
 * Data demo resmi untuk tema VERDANT — Botanical Minimalist (teknis: elora; Raka & Elora).
 * Untuk membuat undangan klien baru dengan tema VERDANT, salin objek ini dan ubah nilainya.
 */
export const eloraDemo: EloraDemoData = {
  slug: "elora",
  templateId: "elora",
  eventDateIso: "2027-01-17T08:00:00+07:00",
  city: "Bogor",

  // Hero
  heroEyebrow: "THE WEDDING OF",
  heroDateText: "Minggu, 17 Januari 2027",
  heroImageUrl: eloraHeroImage,
  heroImageAlt: "Raka dan Elora di taman",
  heroDateParts: ["17", "01", "27"],
  verticalNote: "BOGOR · INDONESIA",

  // Intro
  introEyebrow: "DENGAN PENUH SUKACITA",
  quote: "“Di antara ribuan langkah, semesta menuntun kami menuju rumah yang sama.”",
  introMessage:
    "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menjadi bagian dari hari bahagia kami.",

  // Mempelai
  coupleEyebrow: "BRIDE & GROOM",
  coupleTitleLine1: "Dua hati,",
  coupleTitleLine2: "satu perjalanan.",
  bride: {
    shortName: "Elora",
    fullName: "Elora Anindya",
    childOrder: "Putri pertama dari",
    parents: "Bapak Hendra Wijaya & Ibu Larasati",
    photoUrl:
      "https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1000&q=85",
  },
  groom: {
    shortName: "Raka",
    fullName: "Raka Adinata",
    childOrder: "Putra kedua dari",
    parents: "Bapak Arya Pratama & Ibu Miranti",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85",
  },

  // Kisah Cinta
  storyEyebrow: "OUR LOVE STORY",
  storyIntro:
    "Tidak ada cerita yang tergesa. Hanya dua manusia yang bertumbuh, lalu memilih untuk berjalan beriringan.",
  storyTitleLine1: "Tumbuh bersama,",
  storyTitleLine2: "musim demi musim.",
  story: [
    {
      year: "2019",
      label: "PERTEMUAN",
      title: "Awal yang sederhana",
      description:
        "Sebuah pertemuan singkat di antara buku, kopi hangat, dan hujan sore menjadi percakapan yang tak pernah benar-benar selesai.",
    },
    {
      year: "2021",
      label: "BERTUMBUH",
      title: "Menemukan rumah",
      description:
        "Kami belajar bahwa cinta hadir dalam hal-hal kecil: mendengar, mendukung, dan tetap tinggal di setiap musim.",
      photoUrl:
        "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85",
    },
    {
      year: "2025",
      label: "THE PROMISE",
      title: "Satu pertanyaan, selamanya",
      description:
        "Di taman kecil tempat kami sering bercerita, Raka mengajak Elora memulai bab paling indah dalam hidup kami.",
    },
    {
      year: "2027",
      label: "THE WEDDING",
      title: "Hari yang kami nantikan",
      description:
        "Dengan hati penuh syukur, kami siap mengucap janji dan memulai perjalanan sebagai keluarga.",
    },
  ],

  // Detail Acara
  detailsEyebrow: "WEDDING DETAILS",
  detailsTitle: "Hari bahagia kami.",
  detailsIntro:
    "Kehadiran dan doa hangat Anda akan menjadi hadiah yang sangat berarti bagi kami.",
  events: [
    {
      label: "AKAD NIKAH",
      title: "Minggu, 17 Januari 2027",
      dateText: "Minggu, 17 Januari 2027",
      timeText: "08.00 — 10.00 WIB",
      venueName: "The Garden Hall",
      address: "Jl. Raya Pajajaran No. 45, Baranangsiang, Kota Bogor, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Bogor",
    },
    {
      label: "RESEPSI",
      title: "Minggu, 17 Januari 2027",
      dateText: "Minggu, 17 Januari 2027",
      timeText: "11.00 — 14.00 WIB",
      venueName: "The Glasshouse Garden",
      address: "Jl. Raya Pajajaran No. 45, Baranangsiang, Kota Bogor, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Bogor",
    },
  ],

  // Countdown
  countdownEyebrow: "COUNTING THE DAYS",
  countdownTitle: "Menuju hari yang penuh cinta.",
  countdownImageUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
  countdownImageAlt: "Suasana pernikahan di taman",

  // Galeri
  galleryEyebrow: "OUR GALLERY",
  galleryIntro:
    "Sepenggal kenangan yang kami simpan—tentang tawa, perjalanan, dan cinta yang terasa seperti pulang.",
  galleryTitleLine1: "A little glimpse",
  galleryTitleLine2: "of us.",
  gallery: [
    {
      src: eloraHeroImage,
      alt: "Raka dan Elora berjalan di taman",
      caption: "Us, in our quiet little world.",
    },
    {
      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85",
      alt: "Dekorasi meja pernikahan",
    },
    {
      src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1000&q=85",
      alt: "Detail buket bernuansa alami",
    },
    {
      src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1100&q=85",
      alt: "Detail cincin pernikahan",
    },
  ],

  // Hadiah Digital
  giftEyebrow: "WEDDING GIFT",
  giftTitle: "Tanda kasih.",
  giftDescription:
    "Doa restu Anda adalah hadiah terindah bagi kami. Namun jika ingin berbagi tanda kasih, dapat disampaikan melalui rekening berikut.",
  bankCardType: "DEBIT",
  gift: {
    bankName: "BANK CENTRAL ASIA",
    accountNumber: "1234 5678 90",
    accountHolder: "ELORA ANINDYA",
  },

  // RSVP & Ucapan
  rsvpEyebrow: "KONFIRMASI KEHADIRAN",
  rsvpTitle: "We would love to see you.",
  rsvpDeadline: "10 Januari 2027",
  wishesEyebrow: "WISHES & PRAYERS",
  wishesIntro: "Tinggalkan doa dan pesan hangat untuk mengiringi langkah baru kami.",
  wishesTitleLine1: "Words from",
  wishesTitleLine2: "our dearest.",
  initialWishes: [
    {
      name: "Dinda & Arga",
      message:
        "Semoga perjalanan baru kalian selalu dipenuhi kasih, tawa, dan rumah yang menenangkan.",
      time: "2 jam lalu",
    },
    {
      name: "Keluarga Bapak Hadi",
      message:
        "Barakallahu laka wa baraka 'alaika. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",
      time: "Kemarin",
    },
  ],

  // Penutup
  closingEyebrow: "TERIMA KASIH",
  closingMessage:
    "Merupakan suatu kebahagiaan bagi kami apabila Anda berkenan hadir, berbagi senyum, dan mengirimkan doa terbaik.",
  closingDateDisplay: "17 · 01 · 2027",
  closingImageUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
  closingImageAlt: "Taman tempat pernikahan Raka dan Elora",
  footerMonogram: "R & E",
  footerText: "Made with love for our beginning.",
  musicUrl: "/audio/acoustic-warmth.mp3",
};
