import { STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import { ArrowIcon } from "./Icons";

export function ContactCtaSection() {
  const whatsappLink = createWhatsAppLink();

  return (
    <section className="final-cta" id="contact" data-reveal="">
      <div className="cta-ornament">{STUDIO_INFO.initials}</div>
      <p className="eyebrow">Your story, beautifully shared</p>
      <h2>
        Let&apos;s Make Your Wedding Invitation <em>Beautiful.</em>
      </h2>
      <p>Temukan desain favoritmu dan mulai persiapkan undangan digital untuk hari istimewamu.</p>
      <a className="button button-light" href={whatsappLink} target="_blank" rel="noreferrer">
        Chat via WhatsApp <ArrowIcon />
      </a>
    </section>
  );
}
