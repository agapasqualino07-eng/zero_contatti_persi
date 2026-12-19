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
import { buildFaqJsonLd, buildServiceJsonLd, jsonLdProps } from "@/lib/schema";

export default function Home() {
  return (
    <>
      <PromoBar />
      <Header />
      <main id="contenuto">
        <Hero />
        <ValueStrip />
        <Problem />
        <CalculatorSection />
        <Flow />
        <Stack />
        <Pricing />
        <Guarantees />
        <Doubts />
        <Fit />
        <Comparison />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <StickyCta />
      <script {...jsonLdProps(buildServiceJsonLd())} />
      <script {...jsonLdProps(buildFaqJsonLd())} />
    </>
  );
}
