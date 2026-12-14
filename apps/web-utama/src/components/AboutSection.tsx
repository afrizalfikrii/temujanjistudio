import { ArrowIcon } from "./Icons";

export function AboutSection() {
  return (
    <section className="about section-pad" id="tentang" data-reveal="">
      <div className="about-visual">
        <img
          src="/images/editorial-invitations-1200w.webp"
          srcSet="/images/editorial-invitations-640w.webp 640w, /images/editorial-invitations-1200w.webp 1024w"
          sizes="(max-width: 639px) 88vw, 42vw"
          width={1024}
          height={1280}
          loading="lazy"
          decoding="async"
          alt="Detail undangan pernikahan dengan palet warna hangat"
        />
        <div className="about-caption">
          <span>Our Philosophy</span>
          <em>Beauty in every detail.</em>
        </div>
      </div>
      <div className="about-copy">
        <p className="eyebrow">Meet The Studio</p>
        <h2>Thoughtfully Designed for Your Special Day</h2>
        <p className="large-copy">
          Kami percaya sebuah undangan bukan sekadar informasi—ia adalah kesan pertama dari hari
          yang akan selalu dikenang.
        </p>
        <p>
          Setiap koleksi dibuat dengan perpaduan tipografi, warna, dan detail yang dipilih secara
          cermat. Tujuan kami sederhana: membantu pasangan membagikan kabar bahagia mereka melalui
          pengalaman digital yang terasa personal, indah, dan mudah digunakan.
        </p>
        <a className="text-link" href="#contact">
          Kenali Studio Kami <ArrowIcon />
        </a>
      </div>
    </section>
  );
}
