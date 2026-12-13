import { useEffect, useState } from "react";
import { NAV_ITEMS, STUDIO_INFO, createWhatsAppLink } from "../data/studio";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const whatsappLink = createWhatsAppLink();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`nav-wrap ${menuOpen ? "is-open" : ""}`}>
      <a className="brand" href="#home" aria-label={`${STUDIO_INFO.displayName}, kembali ke beranda`}>
        <span className="brand-mark">{STUDIO_INFO.initials}</span>
        <span>{STUDIO_INFO.name}</span>
      </a>

      <nav className="desktop-nav" aria-label="Navigasi utama">
        {NAV_ITEMS.map(([label, href]) => (
          <a key={label} href={href}>
            {label}
          </a>
        ))}
      </nav>

      <a className="nav-cta" href={whatsappLink} target="_blank" rel="noreferrer">
        Pesan via WhatsApp
      </a>

      <button
        className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
        type="button"
        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span />
        <span />
      </button>
    </header>

      <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <nav aria-label="Navigasi seluler">
          {NAV_ITEMS.map(([label, href], index) => (
            <a
              key={label}
              href={href}
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: `${index * 35}ms` }}
            >
              <span>0{index + 1}</span>
              {label}
            </a>
          ))}
        </nav>
        <a
          className="button button-light"
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          onClick={() => setMenuOpen(false)}
        >
          Konsultasi via WhatsApp
        </a>
      </div>
    </>
  );
}
