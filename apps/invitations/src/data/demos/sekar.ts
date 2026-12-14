import type { InvitationData } from "@temu-janji/shared";
import sekarAmbienceImage from "../../themes/sekar/assets/sekar-ambience.webp";
import sekarBrideImage from "../../themes/sekar/assets/sekar-bride.webp";
import sekarDetailImage from "../../themes/sekar/assets/sekar-detail.webp";
import sekarGroomImage from "../../themes/sekar/assets/sekar-groom.webp";
import sekarHeroImage from "../../themes/sekar/assets/sekar-hero.webp";
import sekarStoryImage from "../../themes/sekar/assets/sekar-story.webp";

export interface SekarDemoData extends InvitationData {
  catalogName: string;
  monogram: string;
  heroEyebrow: string;
  heroDateDisplay: string;
  heroLocationBadge: string;
  heroImageUrl: string;
  heroImageAlt: string;
  closingImageUrl?: string;
  introEyebrow: string;
  introGreeting: string;
  introQuoteTranslation: string;
  coupleEyebrow: string;
  coupleTitle: string;
  coupleSubtitle: string;
  storyEyebrow: string;
  storyTitle: string;
  storySubtitle: string;
  storyFeaturedImageUrl: string;
  storyFeaturedImageAlt: string;
  detailsEyebrow: string;
  detailsTitle: string;
  detailsSubtitle: string;
  countdownEyebrow: string;
  countdownTitle: string;
  countdownDateLabel: string;
  galleryEyebrow: string;
  galleryTitle: string;
  gallerySubtitle: string;
  galleryQuote: string;
  giftEyebrow: string;
  giftTitle: string;
  giftDescription: string;
  rsvpEyebrow: string;
  rsvpTitle: string;
  wishesEyebrow: string;
  wishesTitle: string;
  wishesSubtitle: string;
  closingEyebrow: string;
  closingTitle: string;
  closingMessage: string;
  closingDateDisplay: string;
  hashtag: string;
}

/**
 * Data demo resmi untuk tema PUSAKA — Contemporary Javanese (teknis: sekar).
 * Untuk membuat undangan klien baru dengan tema PUSAKA, salin objek ini dan ubah nilainya.
 */
export const sekarDemo: SekarDemoData = {
  slug: "sekar",
  templateId: "sekar",
  catalogName: "PUSAKA",
  monogram: "S & A",
  eventDateIso: "2026-12-19T08:00:00+07:00",
  city: "Surakarta",

  // 1. Hero & Pembuka
  heroEyebrow: "Pawiwahan Agung · The Wedding Of",
  heroDateDisplay: "Sabtu, 19 Desember 2026",
  heroLocationBadge: "SURAKARTA · JAWA TENGAH",
  heroImageUrl: sekarHeroImage,
  heroImageAlt: "Sekar dan Arya dalam busana pengantin Jawa kontemporer di Pendopo",

  // 2. Atur Pambuka
  introEyebrow: "Atur Pambuka",
  introGreeting: "Rahayu · Assalamu'alaikum Wr. Wb.",
  quote: "“Tresna kang tulus iku kaya dene melati, prasaja nanging tansah ngambar wangi.”",
  introQuoteTranslation:
    "Cinta yang tulus laksana bunga melati—sederhana dalam rupa, namun senantiasa menebarkan keharuman sepanjang waktu.",
  introMessage:
    "Dengan memohon rahmat dan berkah Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir memberikan doa restu pada hari sakral pernikahan putra-putri kami.",

  // 3. Profil Mempelai
  coupleEyebrow: "Kalih Dados Satunggal",
  coupleTitle: "Dua Jiwa, Satu Rumah",
  coupleSubtitle:
    "Dipertemukan dalam kesederhanaan budi, dipersatukan dalam janji suci di hadapan keluarga terkasih.",
  bride: {
    shortName: "Sekar",
    fullName: "Sekar Ayu Kusumaningrum",
    childOrder: "Putri pambarep (pertama) dari",
    parents: "K.R.T. Darmawan Kusuma & R.Ay. Ratna Wulandari",
    instagram: "@sekarayukusuma",
    photoUrl: sekarBrideImage,
  },
  groom: {
    shortName: "Arya",
    fullName: "Arya Pratama Wijaya",
    childOrder: "Putra ragil (bungsu) dari",
    parents: "Bapak Ir. Bambang Wijaya & Ibu Sri Lestari Handayani",
    instagram: "@aryapratamaw",
    photoUrl: sekarGroomImage,
  },

  // 4. Lampahan Tresna
  storyEyebrow: "Lampahan Tresna",
  storyTitle: "Jejak Kisah Kami",
  storySubtitle:
    "Setiap musim menuntun langkah kami menuju kedewasaan, kesabaran, dan keyakinan yang sama.",
  storyFeaturedImageUrl: sekarStoryImage,
  storyFeaturedImageAlt: "Sekar dan Arya berjalan beriringan di halaman Pendopo",
  story: [
    {
      year: "2020",
      label: "Bab I · Tepung",
      title: "Pertemuan di Kota Budaya",
      description:
        "Sebuah diskusi arsitektur pusaka di Solo menjadi awal dari perbincangan hangat tentang tradisi, keluarga, dan impian masa depan.",
    },
    {
      year: "2022",
      label: "Bab II · Nyawiji",
      title: "Menjaga Rasa dalam Jarak",
      description:
        "Di sela kesibukan kota yang berbeda, kami belajar bahwa ketulusan selalu menemukan jalan pulang.",
    },
    {
      year: "2025",
      label: "Bab III · Paningset",
      title: "Satu Ikat Janji Keluarga",
      description:
        "Di pendopo keluarga, kedua orang tua merestui niat baik kami melalui prosesi lamaran yang hangat dan khidmat.",
    },
    {
      year: "2026",
      label: "Bab IV · Pawiwahan",
      title: "Melangkah Menuju Selamanya",
      description:
        "Kini kami siap merayakan hari yang telah lama dinanti bersama keluarga, sahabat, dan orang-orang tercinta.",
    },
  ],

  // 5. Pawiwahan & Pahargyan
  detailsEyebrow: "Pawiwahan & Pahargyan",
  detailsTitle: "Rangkaian Hari Bahagia",
  detailsSubtitle:
    "Kehadiran serta doa pangestu Bapak/Ibu/Saudara/i merupakan kehormatan terbesar bagi keluarga kami.",
  events: [
    {
      label: "01 / Akad & Panggih",
      title: "Ijab Kabul & Adat Panggih",
      dateText: "Sabtu, 19 Desember 2026",
      timeText: "08.00 — 10.00 WIB",
      venueName: "Pendopo Ndalem Suryowijayan",
      address: "Jl. Slamet Riyadi No. 128, Kauman, Surakarta, Jawa Tengah",
      mapsUrl: "https://maps.google.com/?q=Keraton+Surakarta+Hadiningrat",
    },
    {
      label: "02 / Pahargyan",
      title: "Resepsi Pernikahan",
      dateText: "Sabtu, 19 Desember 2026",
      timeText: "11.30 — 14.30 WIB",
      venueName: "Bale Agung Pendopo Suryowijayan",
      address: "Jl. Slamet Riyadi No. 128, Kauman, Surakarta, Jawa Tengah",
      mapsUrl: "https://maps.google.com/?q=Keraton+Surakarta+Hadiningrat",
    },
  ],

  // 6. Countdown
  countdownEyebrow: "Ngantu-antu Dinten Bahagia",
  countdownTitle: "Menghitung Hari Menuju Akad",
  countdownDateLabel: "19 Desember 2026 · Surakarta",

  // 7. Galeri Kenangan
  galleryEyebrow: "Galeri Kenangan",
  galleryTitle: "Bingkai Kebahagiaan",
  gallerySubtitle:
    "Potret kehangatan tradisi Jawa yang kami abadikan dalam nuansa kontemporer.",
  gallery: [
    {
      src: sekarDetailImage,
      alt: "Detail tangan pengantin Jawa dengan cincin emas dan buket melati",
      caption: "Melati & Janji Suci",
    },
    {
      src: sekarAmbienceImage,
      alt: "Suasana meja perjamuan Pendopo bernuansa terracotta dan lilin hangat",
      caption: "Hangatnya Pendopo",
    },
    {
      src: sekarStoryImage,
      alt: "Sekar dan Arya berjalan bersama di taman Pendopo",
      caption: "Langkah Seiring",
    },
    {
      src: sekarHeroImage,
      alt: "Potret Sekar dan Arya dalam busana kebaya ivory dan beskap sogan",
      caption: "Surakarta · 2026",
    },
  ],
  galleryQuote: "“Setya ing janji, rukun ing lampah, tentrem ing ati.”",

  // 8. Tali Asih
  giftEyebrow: "Tali Asih",
  giftTitle: "Tanda Kasih & Restu",
  giftDescription:
    "Doa restu Anda adalah anugerah terindah bagi kami. Namun apabila berkenan menyampaikan tanda kasih, dapat disalurkan melalui rekening berikut:",
  gift: {
    bankName: "BANK MANDIRI",
    accountNumber: "1380 0246 8910",
    accountHolder: "Sekar Ayu Kusumaningrum",
  },

  // 9 & 10. RSVP & Ucapan
  rsvpEyebrow: "Konfirmasi Kehadiran",
  rsvpTitle: "Kersa Rawuh?",
  rsvpDeadline: "10 Desember 2026",
  wishesEyebrow: "Doa Pangestu",
  wishesTitle: "Ucapan & Doa Restu",
  wishesSubtitle: "Titipkan doa hangat untuk mengiringi langkah awal rumah tangga kami.",
  initialWishes: [
    {
      name: "Keluarga Besar Keraton Surakarta",
      message:
        "Nderek mangayubagya, Sekar lan Arya. Mugi tansah pinaringan rahayu, rukun, lan kabegjan ing salawas-lawase.",
      time: "Hari ini",
    },
    {
      name: "Damar & Laras",
      message:
        "Selamat menempuh hidup baru untuk sahabat terbaik kami. Semoga selalu saling menjaga dan menjadi rumah ternyaman.",
      time: "Kemarin",
    },
  ],

  // 11. Matur Nuwun
  closingEyebrow: "Matur Nuwun Sanget",
  closingTitle: "Matur Nuwun",
  closingMessage:
    "Merupakan suatu kehormatan dan kebahagiaan mendalam apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.",
  closingDateDisplay: "19 · 12 · 2026",
  hashtag: "#SEKARARYA",

  // Slot kesiapan audio gamelan untuk pengembangan tahap berikutnya (UI-only di Tahap 4F)
  musicUrl: "/audio/javanese-gamelan.ogg",
};
