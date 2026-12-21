import { CtaLink } from "./cta-link";
import { offer, whatsappConfigured } from "@/lib/site-config";

export function FinalCta({ promoActive }: { promoActive: boolean }) {
  return (
    <section id="contatto" className="bg-ink text-paper">
      <div className="mx-auto max-w-4xl px-5 py-16 text-center lg:py-24">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
          Scopra quanti clienti perde. Gratis.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-paper/75">
          {offer.auditDays} giorni di audit, un report in sede e nessun obbligo.
          {promoActive && ` Richieda l'audit entro il ${offer.promoDeadline} per tenere setup a 0 € e primo mese gratis.`}
        </p>
        <div className="mt-8 flex justify-center">
          <CtaLink variant="onDark" />
        </div>
        {!whatsappConfigured && (
          <p className="mx-auto mt-6 max-w-md rounded-xl border border-dashed border-amber/60 p-4 text-sm text-amber">
            Anteprima: il numero WhatsApp non è ancora impostato. Quando lo sarà, i pulsanti apriranno la chat con un messaggio già scritto.
          </p>
        )}
        <div className="mx-auto mt-14 max-w-xl border-t border-white/15 pt-8 text-left text-paper/75">
          <p className="font-semibold text-paper">Chi c&apos;è dietro</p>
          <p className="mt-2 leading-relaxed">
            Siamo in due, a Catania. Agatino segue i clienti e la vendita, il socio, ingegnere informatico, costruisce il sistema. Se scrive, risponde una persona.
          </p>
        </div>
      </div>
    </section>
  );
}
