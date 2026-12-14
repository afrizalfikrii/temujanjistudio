import { PRICING_PLANS } from "../data/pricing";
import { STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import { ArrowIcon } from "./Icons";

export function PricingSection() {
  return (
    <section className="pricing section-pad" id="harga">
      <div className="section-heading centered">
        <p className="eyebrow">Curated For You</p>
        <h2>Choose Your Perfect Package</h2>
        <p>
          Setiap pasangan memiliki kebutuhan berbeda. Harga dan ketersediaan fitur dikonfirmasi
          saat konsultasi.
        </p>
      </div>
      <div className="pricing-grid">
        {PRICING_PLANS.map((plan, index) => {
          const packageLink = createWhatsAppLink(
            `Halo ${STUDIO_INFO.displayName}, saya ingin menanyakan detail paket ${plan.name} (${plan.subtitle}).`,
          );

          return (
            <article
              className={`price-card ${plan.featured ? "featured" : ""}`}
              key={plan.name}
              data-reveal=""
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              {plan.featured && <span className="popular">Most Loved</span>}
              <p className="eyebrow">{plan.subtitle}</p>
              <h3>{plan.name}</h3>
              <p className="plan-price">{plan.price}</p>
              <p className="price-note">{plan.priceNote}</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span> {feature}
                  </li>
                ))}
              </ul>
              <a
                className={`button ${plan.featured ? "button-light" : "button-outline"}`}
                href={packageLink}
                target="_blank"
                rel="noreferrer"
              >
                Tanya Paket <ArrowIcon />
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
