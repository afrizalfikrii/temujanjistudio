import { NAV_ITEMS, STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import { TEMPLATES } from "../data/templates";

export function Footer() {
  const whatsappLink = createWhatsAppLink();

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <a className="brand brand-light" href="#home">
            <span className="brand-mark">{STUDIO_INFO.initials}</span>
            <span>{STUDIO_INFO.name}</span>
          </a>
          <p>Undangan digital yang dirancang dengan indah untuk cerita yang layak dikenang.</p>
        </div>

        <div className="footer-col">
          <h3>Navigate</h3>
          {NAV_ITEMS.slice(0, 5).map(([label, href]) => (
            <a href={href} key={label}>
              {label}
            </a>
          ))}
        </div>

        <div className="footer-col">
          <h3>Collections</h3>
          {TEMPLATES.map((template) => (
            <a href="#katalog" key={template.id}>
              {template.name}
            </a>
          ))}
        </div>

        <div className="footer-col">
          <h3>Connect</h3>
          <a href={whatsappLink} target="_blank" rel="noreferrer">
            WhatsApp · {STUDIO_INFO.whatsappDisplay}
          </a>
          <p>
            Available for consultation
            <br />
            Monday — Saturday
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {STUDIO_INFO.copyrightYear} {STUDIO_INFO.name}. All rights reserved.
        </span>
        <span>Made with intention for every love story.</span>
      </div>
    </footer>
  );
}
