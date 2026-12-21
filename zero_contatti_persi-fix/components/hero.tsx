import { CtaLink } from "./cta-link";
import { ChatMock } from "./chat-mock";
import { offer } from "@/lib/site-config";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:pb-24">
      <div>
        <p className="mb-4 inline-flex rounded-full border border-line bg-card px-3 py-1 text-sm text-muted">
          Per concessionarie e rivenditori auto · Catania e Sicilia orientale
        </p>
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Ogni chiamata a cui non risponde è un cliente che chiama un&apos;altra concessionaria.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          {`Rispondiamo entro ${offer.responseMinutes} minuti alle chiamate perse e ai messaggi WhatsApp, anche la sera e la domenica. Capiamo quale auto cerca il cliente, fissiamo la visita nell'agenda del suo venditore e le passiamo il contatto già qualificato.`}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <CtaLink />
          <a href="#come-funziona" className="inline-flex min-h-14 items-center justify-center px-4 font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
            Vedo come funziona
          </a>
        </div>
        <p className="mt-4 text-sm text-muted">
          Per {offer.auditDays} giorni contiamo i contatti che perde, senza rispondere al posto suo. Se i numeri sono bassi, finisce lì.
        </p>
      </div>
      <ChatMock />
    </section>
  );
}
