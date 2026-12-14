import { ORDER_STEPS, createWhatsAppLink } from "../data/studio";
import { ArrowIcon } from "./Icons";

export function ProcessSection() {
  const whatsappLink = createWhatsAppLink();

  return (
    <section className="process section-pad" id="cara-pesan" data-reveal="">
      <div className="process-intro">
        <p className="eyebrow">How It Works</p>
        <h2>Simple Steps to Your Perfect Invitation</h2>
        <p>
          Dari memilih desain hingga menerima tautan undangan, kami membuat setiap langkah terasa
          mudah dan menyenangkan.
        </p>
        <a className="text-link" href={whatsappLink} target="_blank" rel="noreferrer">
          Mulai Konsultasi <ArrowIcon />
        </a>
      </div>
      <div className="steps">
        {ORDER_STEPS.map(([label, text], index) => (
          <div className="step" key={label}>
            <span className="step-number">0{index + 1}</span>
            <div>
              <small>{label}</small>
              <h3>{text}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
