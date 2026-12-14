import { useState } from "react";
import { FAQS } from "../data/faqs";

export function FaqSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="faq section-pad" data-reveal="">
      <div className="faq-intro">
        <p className="eyebrow">Questions, Answered</p>
        <h2>Frequently Asked Questions</h2>
        <p>Masih ada pertanyaan lain? Kami dengan senang hati membantu melalui WhatsApp.</p>
      </div>
      <div className="accordion">
        {FAQS.map((faq, index) => {
          const isOpen = openFaq === index;
          return (
            <div className={`faq-item ${isOpen ? "open" : ""}`} key={faq.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                onClick={() => setOpenFaq(isOpen ? null : index)}
              >
                <span>{faq.q}</span>
                <i aria-hidden="true" />
              </button>
              <div className="faq-answer" id={`faq-answer-${index}`}>
                <p>{faq.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
