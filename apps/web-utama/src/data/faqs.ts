/**
 * Data pertanyaan yang sering diajukan (FAQ) di halaman utama.
 */

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQS: FaqItem[] = [
  {
    q: "Bagaimana cara memesan undangan?",
    a: "Pilih desain yang paling sesuai, lihat tampilan demonya, lalu hubungi kami melalui WhatsApp. Tim kami akan mengarahkan proses pengiriman data dan konfirmasi pesanan.",
  },
  {
    q: "Apakah undangan bisa dibuka di HP?",
    a: "Seluruh konsep undangan kami dirancang dengan pendekatan mobile-first agar nyaman dilihat dan dibagikan melalui berbagai ukuran layar.",
  },
  {
    q: "Apakah desain bisa disesuaikan?",
    a: "Penyesuaian dasar dan opsi personalisasi bergantung pada paket dan desain yang dipilih. Sampaikan kebutuhanmu saat konsultasi untuk kami cek lebih lanjut.",
  },
  {
    q: "Berapa lama proses pengerjaan?",
    a: "Waktu pengerjaan akan diinformasikan setelah detail acara, pilihan desain, dan kebutuhan penyesuaian diterima secara lengkap.",
  },
  {
    q: "Apakah tersedia fitur RSVP?",
    a: "Opsi RSVP tersedia pada rancangan paket tertentu. Ketersediaan dan detail implementasinya akan dikonfirmasi saat konsultasi.",
  },
  {
    q: "Bagaimana cara membagikan undangan?",
    a: "Setelah selesai, kamu akan menerima tautan undangan yang dapat disalin dan dibagikan melalui WhatsApp atau platform komunikasi lainnya.",
  },
];
