import { Header } from "@/components/header";
import { PromoBar } from "@/components/promo-bar";
import { Hero } from "@/components/hero";
import { Problem } from "@/components/problem";
import { CalculatorSection } from "@/components/calculator-section";
import { Flow } from "@/components/flow";
import { Stack } from "@/components/stack";
import { Pricing } from "@/components/pricing";
import { Guarantees } from "@/components/guarantees";
import { Fit } from "@/components/fit";
import { Comparison } from "@/components/comparison";
import { Doubts } from "@/components/doubts";
import { ValueStrip } from "@/components/value-strip";
import { Faq } from "@/components/faq";
import { FinalCta } from "@/components/final-cta";
import { Footer } from "@/components/footer";
import { StickyCta } from "@/components/sticky-cta";
import { getFaqs } from "@/lib/faq-data";
import { buildFaqJsonLd, buildServiceJsonLd, jsonLdProps } from "@/lib/schema";
import { isPromoActive } from "@/lib/site-config";

// La pagina è statica ma si rigenera ogni ora: così la promo sparisce da sola
// alla scadenza, senza bisogno di un nuovo deploy.
export const revalidate = 3600;

export default function Home() {
  const promoActive = isPromoActive();
  const faqs = getFaqs(promoActive);
  return (
    <>
      {promoActive && <PromoBar />}
      <Header />
      <main id="contenuto">
        <Hero promoActive={promoActive} />
        <ValueStrip />
        <Problem />
        <CalculatorSection />
        <Flow />
        <Stack />
        <Pricing promoActive={promoActive} />
        <Guarantees />
        <Doubts promoActive={promoActive} />
        <Fit />
        <Comparison />
        <Faq faqs={faqs} />
        <FinalCta promoActive={promoActive} />
      </main>
      <Footer />
      <StickyCta />
      <script {...jsonLdProps(buildServiceJsonLd())} />
      <script {...jsonLdProps(buildFaqJsonLd(faqs))} />
    </>
  );
}
