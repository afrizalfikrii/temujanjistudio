import { AboutSection } from "../components/AboutSection";
import { BenefitsSection } from "../components/BenefitsSection";
import { CatalogSection } from "../components/CatalogSection";
import { ContactCtaSection } from "../components/ContactCtaSection";
import { FaqSection } from "../components/FaqSection";
import { Footer } from "../components/Footer";
import { HeroSection } from "../components/HeroSection";
import { Navbar } from "../components/Navbar";
import { PricingSection } from "../components/PricingSection";
import { ProcessSection } from "../components/ProcessSection";
import { useScrollReveal } from "../hooks/useScrollReveal";

export function HomePage() {
  useScrollReveal();

  return (
    <div className="site-shell">
      <Navbar />
      <main>
        <HeroSection />
        <CatalogSection />
        <BenefitsSection />
        <ProcessSection />
        <PricingSection />
        <AboutSection />
        <FaqSection />
        <ContactCtaSection />
      </main>
      <Footer />
    </div>
  );
}
