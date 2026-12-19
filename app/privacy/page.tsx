import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function Privacy() {
  const owner = siteConfig.legalName || "[ragione sociale da inserire]";
  const email = siteConfig.contactEmail || "[email di contatto da inserire]";
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <Link href="/" className="text-sm text-muted underline underline-offset-4">← Torna alla pagina</Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">Privacy</h1>
      <div className="mt-8 space-y-5 leading-relaxed text-muted">
        <p><strong className="text-ink">Titolare.</strong> {owner}, Catania. Contatto: {email}.</p>
        <p><strong className="text-ink">Questo sito.</strong> Non usa cookie di profilazione né strumenti di analisi e non raccoglie dati con moduli. Il server che ospita il sito registra, per sicurezza, dati tecnici di navigazione come l&apos;indirizzo IP.</p>
        <p><strong className="text-ink">WhatsApp.</strong> Se ci scrivi tramite il pulsante, i dati che ci invii (numero, nome, testo del messaggio) li usiamo solo per rispondere alla tua richiesta di audit. WhatsApp è un servizio di terzi con una propria informativa.</p>
        <p><strong className="text-ink">Conservazione e diritti.</strong> Conserviamo i messaggi per il tempo necessario a risponderti e a gestire un eventuale rapporto. Puoi chiederci accesso, rettifica o cancellazione scrivendo al contatto indicato sopra.</p>
        <p className="rounded-xl border border-dashed border-line p-4 text-sm">Bozza da far rivedere a un legale privacy prima della pubblicazione.</p>
      </div>
    </main>
  );
}
