import { Calculator } from "./calculator";
import { offer } from "@/lib/site-config";

export function CalculatorSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Quanto vale rispondere a tutti?
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Inserisca i suoi numeri. Il risultato è una stima prudente, calcolata solo sui contatti che oggi restano senza risposta.
      </p>
      <div className="mt-10">
        <Calculator monthlyFee={offer.monthlyPrice} />
      </div>
    </section>
  );
}
