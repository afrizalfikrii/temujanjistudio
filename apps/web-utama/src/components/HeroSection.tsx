import { STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import { TEMPLATES } from "../data/templates";
import { ArrowIcon } from "./Icons";

export function HeroSection() {
  const whatsappLink = createWhatsAppLink();
  const totalTemplates = String(TEMPLATES.length).padStart(2, "0");

  return (
    <section className="hero" id="home">
      <div className="hero-copy">
        <p className="eyebrow">{STUDIO_INFO.tagline}</p>
        <h1>
          Every Love Story Deserves a <em>Beautiful Invitation.</em>
        </h1>
        <p className="hero-lead">
          Temukan undangan digital yang elegan, personal, dan mudah dibagikan untuk hari
          istimewamu.
        </p>
        <div className="hero-actions">
          <a className="button button-dark" href="#katalog">
            Jelajahi Katalog <ArrowIcon />
          </a>
          <a className="text-link" href={whatsappLink} target="_blank" rel="noreferrer">
            Konsultasi via WhatsApp <ArrowIcon />
          </a>
        </div>
        <div className="hero-note">
          <span>Designed with intention</span>
          <i />
          <span>Made for your story</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="image-frame">
          <img
            src="/images/editorial-invitations-1200w.webp"
            srcSet="/images/editorial-invitations-640w.webp 640w, /images/editorial-invitations-1200w.webp 1024w"
            sizes="(max-width: 899px) 92vw, 45vw"
            width={1024}
            height={1280}
            fetchPriority="high"
            decoding="async"
            alt="Komposisi editorial koleksi undangan pernikahan elegan"
          />
        </div>
        <div className="floating-card floating-card-top">
          <span>EST.</span>
          <strong>with love</strong>
        </div>
        <div className="floating-card floating-card-bottom">
          <span>THE COLLECTION</span>
          <strong>Timelessly yours</strong>
          <small>Explore {totalTemplates} signature designs</small>
        </div>
      </div>
    </section>
  );
}
