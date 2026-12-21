import { formatEuro, offer } from "./site-config";

export type FaqItem = { q: string; a: string };

/** Le risposte che citano la promo cambiano da sole dopo la scadenza. */
export function getFaqs(promoActive: boolean): FaqItem[] {
  return [
    {
      q: "Rispondo già io a tutti.",
      a: `Allora l'audit lo dimostra e a te non serve niente. Per ${offer.auditDays} giorni si contano chiamate e messaggi, senza rispondere al posto tuo. Se rispondi a tutti entro pochi minuti, il report lo mostra e ci si ferma lì.`,
    },
    {
      q: "Ho già Subito, mi basta.",
      a: "Subito resta il tuo canale. Il servizio lavora sui contatti che arrivano al tuo telefono, a WhatsApp e al sito e che oggi restano senza risposta. Non entra nel tuo account e non fa automazioni sui portali: i termini di Subito le vietano.",
    },
    {
      q: `${offer.monthlyPrice} euro al mese sono tanti.`,
      a:
        "Se il tuo margine medio è di 1.800 € ad auto, un'auto in più ogni 3-4 mesi copre il canone. Prima di pagare vedi i tuoi numeri nell'audit" +
        (promoActive
          ? `, e se lo chiedi entro il ${offer.promoDeadline} non paghi né il setup né il primo mese.`
          : `. Il setup di ${formatEuro(offer.setupPrice)} si paga una volta sola, alla partenza.`),
    },
    {
      q: "Online ci sono assistenti a 70 euro al mese.",
      a: `È vero, e per alcune attività vanno bene. Sono software generici: li configuri e li tieni aggiornati tu. Qui la configurazione la facciamo noi in ${offer.activationDays} giorni, si lavora sul tuo listino e ti garantiamo per contratto la copertura dei contatti. Se preferisci il fai-da-te, è una scelta valida.`,
    },
    {
      q: "AutoScout24 ha già un assistente AI.",
      a: "Copre i contatti che arrivano da AutoScout24. Qui si lavora su telefono e WhatsApp, che restano fuori, e la visita viene fissata nell'agenda del tuo venditore, cosa che a oggi lui non fa.",
    },
    {
      q: "I clienti vogliono parlare con una persona.",
      a: `L'assistente si presenta subito come AI, fa due domande e passa il cliente a una persona. Chi vuole un venditore scrive PERSONA e l'assistente si ferma. Meglio una risposta in ${offer.responseMinutes} minuti che nessuna fino a lunedì.`,
    },
    {
      q: "I miei venditori non vogliono.",
      a: "L'assistente non tocca le loro trattative. Porta clienti già qualificati con un riepilogo, e quando il venditore prende la chat tace. Te lo mostriamo in sede.",
    },
    {
      q: "E la privacy?",
      a: "I dati sono conservati in Europa e firmiamo l'accordo GDPR (art. 28). Il primo messaggio parte solo a chi ha chiamato o scritto, e ogni cliente può scrivere STOP per non ricevere altro.",
    },
    {
      q: "E se il mio concorrente vuole lo stesso servizio?",
      a: "Nella tua zona lavoriamo con una sola concessionaria: una per comune, e nelle città una per quartiere. Se un'altra concessionaria della tua zona ci chiede il servizio, siamo tenuti a chiederti prima il permesso. Senza il tuo sì, non partiamo con lui.",
    },
    {
      q: "Cosa devo fare io?",
      a: `Circa ${offer.ownerMinutes} minuti: ci dici orari e venditori, compili l'Excel del parco auto che ti regaliamo e attivi l'inoltro di chiamata. Il resto lo facciamo noi in ${offer.activationDays} giorni.`,
    },
    {
      q: `Cosa succede dopo i ${offer.auditDays} giorni?`,
      a: "Ricevi il report in sede. Se decidi di partire, attiviamo il servizio. Altrimenti finisce lì, senza costi.",
    },
  ];
}
