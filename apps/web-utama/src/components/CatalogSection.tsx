import { STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import { TEMPLATES } from "../data/templates";
import { ArrowIcon } from "./Icons";

export function CatalogSection() {
  return (
    <section className="catalog section-pad" id="katalog">
      <div className="section-heading heading-split" data-reveal="">
        <div>
          <p className="eyebrow">Signature Collection · {STUDIO_INFO.copyrightYear}</p>
          <h2>Find Your Perfect Invitation</h2>
        </div>
        <p>Temukan desain yang paling menggambarkan cerita dan karakter pernikahanmu.</p>
      </div>

      <div className="template-list">
        {TEMPLATES.map((template, index) => {
          const orderMessage = `Halo ${STUDIO_INFO.displayName}, saya tertarik dengan template ${template.name} (${template.type}).`;
          const orderLink = createWhatsAppLink(orderMessage);

          const previewInner = (
            <>
              <img
                src={template.previewImageUrl}
                srcSet={template.previewImageSrcSet}
                sizes="(max-width: 639px) 92vw, (max-width: 1199px) 48vw, 560px"
                width={800}
                height={1000}
                alt={template.previewImageAlt}
                className="template-preview-image"
                loading="lazy"
                decoding="async"
              />
              <div className="template-art-scrim" aria-hidden="true" />
              <div className="art-number">0{index + 1}</div>
              <span className="art-label">{template.type}</span>
            </>
          );

          return (
            <article
              className={`template-item ${index % 2 ? "reverse" : ""}`}
              key={template.id}
              data-reveal=""
              style={{ transitionDelay: `${Math.min(index, 2) * 70}ms` }}
            >
              {template.demoAvailable && template.demoUrl ? (
                <a
                  href={template.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Lihat demo tema ${template.name}`}
                  className={`template-art ${template.className}`}
                >
                  {previewInner}
                </a>
              ) : (
                <div className={`template-art ${template.className}`}>
                  {previewInner}
                </div>
              )}

              <div className="template-copy">
                <span className="template-index">Collection / 0{index + 1}</span>
                <h3>{template.name}</h3>
                <p className="template-type">{template.type}</p>
                <p>{template.description}</p>
                <p className="price">{template.price}</p>
                <div className="template-actions">
                  {template.demoAvailable && template.demoUrl ? (
                    <a
                      className="button button-outline"
                      href={template.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Lihat Demo
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="button button-outline button-demo-soon"
                      disabled
                      title={`Preview demo interaktif (${template.demoUrl ?? ""}) akan diaktifkan setelah domain aplikasi demo dikonfigurasi.`}
                    >
                      Demo Segera Hadir
                    </button>
                  )}

                  <a
                    className="text-link"
                    href={orderLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Pesan Sekarang <ArrowIcon />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
