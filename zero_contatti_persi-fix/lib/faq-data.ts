import { formatEuro, offer } from "./site-config";

export type FaqItem = { q: string; a: string };

/** Le risposte che citano la promo cambiano da sole dopo la scadenza. */
export function getFaqs(promoActive: boolean): FaqItem[] {
  return [
    {
      q: "Rispondo già io a tutti.",
      a: `Allora l'audit lo dimostra e non le serve niente. Per ${offer.auditDays} giorni contiamo chiamate e messaggi senza rispondere al posto suo. Se risponde a tutti entro pochi minuti, il report lo mostra e ci fermiamo lì.`,
    },
    {
      q: "Ho già Subito, mi basta.",
      a: "Subito resta il suo canale. Noi lavoriamo sui contatti che arrivano al suo telefono, a WhatsApp e al sito, e che oggi restano senza risposta. Non entriamo nel suo account e non facciamo automazioni sui portali: i termini di Subito le vietano.",
    },
    {
      q: `${offer.monthlyPrice} euro al mese sono tanti.`,
      a:
        "Se il suo margine medio è di 1.800 € ad auto, un'auto in più ogni 3-4 mesi copre il canone. Prima di pagare vede i suoi numeri nell'audit" +
        (promoActive
          ? `, e per chi richiede l'audit entro il ${offer.promoDeadline} non si paga né il setup né il primo mese.`
          : `. Il setup di ${formatEuro(offer.setupPrice)} si paga una volta sola, alla partenza.`),
    },
    {
      q: "Online ci sono assistenti a 70 euro al mese.",
      a: `Vero, e per alcune attività vanno bene. Sono software generici: li configura e li tiene aggiornati lei. Noi facciamo la configurazione in ${offer.activationDays} giorni, lavoriamo sul suo listino e le garantiamo per contratto il tempo di risposta. Se preferisce il fai-da-te, è una scelta valida.`,
    },
    {
      q: "AutoScout24 ha già un assistente AI.",
      a: "Copre i contatti che arrivano da AutoScout24. Chiamate perse, WhatsApp e sito restano fuori, e a oggi non fissa la visita nell'agenda del suo venditore.",
    },
    {
      q: "I clienti vogliono parlare con una persona.",
      a: `L'assistente dice subito che è un assistente AI, fa due domande e passa a una persona. Chi vuole un venditore scrive PERSONA e l'assistente si ferma. Meglio una risposta in ${offer.responseMinutes} minuti che nessuna fino a lunedì.`,
    },
    {
      q: "I miei venditori non vogliono.",
      a: "L'assistente non tocca le loro trattative. Porta clienti già qualificati con un riepilogo, e quando il venditore prende la chat l'assistente tace. Possiamo mostrarglielo in sede.",
    },
    {
      q: "E la privacy?",
      a: "I dati sono conservati in Europa e firmiamo l'accordo GDPR (art. 28). Il primo messaggio parte solo a chi ha chiamato o scritto, e ogni cliente può scrivere STOP per non ricevere altro.",
    },
    {
      q: "Cosa devo fare io?",
      a: `Circa ${offer.ownerMinutes} minuti: ci dice orari e venditori, ci manda il listino (Excel o Google Sheet) e attiva l'inoltro di chiamata. Il resto lo facciamo noi in ${offer.activationDays} giorni.`,
    },
    {
      q: `Cosa succede dopo i ${offer.auditDays} giorni?`,
      a: "Le portiamo il report in sede. Se decide di partire, attiviamo il servizio. Altrimenti finisce lì, senza costi.",
    },
  ];
}
