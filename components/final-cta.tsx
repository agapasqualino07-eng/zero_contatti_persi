import { CtaLink } from "./cta-link";
import { offer, whatsappConfigured } from "@/lib/site-config";

const partnerMessage = "Buongiorno, siamo un'agenzia o un fornitore di concessionarie e vorremmo parlare di collaborazione su Zero contatti persi.";

export function FinalCta({ promoActive }: { promoActive: boolean }) {
  return (
    <section id="contatto" className="relative overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[40rem] -translate-x-1/2 rounded-full bg-ok/25 blur-3xl" />
      <div className="relative mx-auto max-w-4xl px-5 py-24 text-center lg:py-32">
        <h2 className="font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl">Scopri quanti clienti perdi. Gratis.</h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-paper/75">
          {offer.auditDays} giorni di audit, un report in sede e nessun obbligo. Con la richiesta ricevi in regalo l&apos;Excel per il parco auto.
          {promoActive && ` Se lo chiedi entro il ${offer.promoDeadline}, tieni il setup a 0 € e primo mese gratis.`}
        </p>
        <div className="mt-9 flex justify-center"><CtaLink variant="bright" /></div>
        {!whatsappConfigured && (
          <p className="mx-auto mt-6 max-w-md rounded-xl border border-dashed border-amber/60 p-4 text-sm text-amber">
            Anteprima: il numero WhatsApp non è ancora impostato. Quando lo sarà, i pulsanti apriranno la chat con un messaggio già scritto.
          </p>
        )}
        <div className="mx-auto mt-16 grid max-w-3xl gap-10 border-t border-white/15 pt-10 text-left sm:grid-cols-2">
          <div>
            <p className="font-display text-xl">Chi c&apos;è dietro</p>
            <p className="mt-3 leading-relaxed text-paper/70">
              Siamo in due, a Catania: uno segue i clienti e la vendita, l&apos;altro, ingegnere informatico, costruisce il sistema. Se scrivi, ti risponde una persona.
            </p>
          </div>
          <div>
            <p className="font-display text-xl">Agenzie e fornitori</p>
            <p className="mt-3 leading-relaxed text-paper/70">Lavori già con concessionarie? Possiamo portare il servizio ai tuoi clienti.</p>
            <CtaLink size="md" variant="ghostDark" message={partnerMessage} className="mt-4">Parliamo di collaborazione</CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
