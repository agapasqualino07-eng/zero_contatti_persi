import { Calculator } from "./calculator";
import { Section, SectionHeading } from "./section";
import { offer } from "@/lib/site-config";

export function CalculatorSection() {
  return (
    <Section tone="dark">
      <SectionHeading
        dark
        eyebrow="Il calcolo"
        title="Quanto vale rispondere a tutti?"
        sub="Inserisci i tuoi numeri. Il risultato è una stima prudente, calcolata solo sui contatti che oggi restano senza risposta."
      />
      <div className="mt-12">
        <Calculator monthlyFee={offer.monthlyPrice} />
      </div>
    </Section>
  );
}
