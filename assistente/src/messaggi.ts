// Tutti i testi che il bot manda. Il bot dà del lei ai clienti del concessionario.
// I tre template vanno sottoposti a Meta per l'approvazione: la categoria proposta è "utility"
// (legati a una richiesta del cliente, senza contenuti promozionali).
import type { NomeTemplate } from "./porte.ts";
import type { Auto } from "./tipi.ts";
import { descriviAuto } from "./listino.ts";
import { formatEuro, formatKm } from "./testo.ts";

const COMANDI = "Scriva PERSONA per parlare con un venditore, STOP per non ricevere altri messaggi.";

const TEMPLATE: Record<NomeTemplate, string> = {
  // {{1}} = nome concessionaria
  primo_contatto:
    "Buongiorno, sono l'assistente virtuale di {{1}}, un sistema di intelligenza artificiale. Ha chiamato poco fa e ha chiesto di essere ricontattato qui. Quale auto le interessa? Mi scriva marca e modello.\n\n" + COMANDI,
  // {{1}} = nome concessionaria
  ripresa_contatto:
    "Buongiorno, sono l'assistente virtuale di {{1}}. Le scrivo per la sua richiesta di qualche giorno fa: se le interessa ancora, mi risponda qui.\n\n" + COMANDI,
  // {{1}} = nome concessionaria, {{2}} = data e ora, {{3}} = indirizzo
  promemoria_visita:
    "Promemoria da {{1}}: la aspettiamo {{2}} in {{3}}. Se non può venire, mi risponda qui e avviso il venditore.",
};

export type MotivoPassaggio = "persona" | "dubbio" | "orario" | "dopo_visita" | "non_interessato";

export function testoTemplate(nome: NomeTemplate, parametri: string[]): string {
  return TEMPLATE[nome].replace(/\{\{(\d)\}\}/g, (_, i) => parametri[Number(i) - 1] ?? "");
}

export const M = {
  presentazione: (concessionaria: string) =>
    `Buongiorno, sono l'assistente virtuale di ${concessionaria}, un sistema di intelligenza artificiale. Le rispondo subito e passo la sua richiesta a un venditore.\n\n${COMANDI}`,

  chiediAuto: "Quale auto le interessa? Mi scriva marca e modello.",
  autoNonTrovata: "Non trovo questa auto nel nostro listino. Mi scrive marca e modello? Per esempio: Fiat Panda.",

  schedaAuto(a: Auto): string {
    const dettagli = [a.km !== undefined ? formatKm(a.km) : "", a.alimentazione.toLowerCase(), a.cambio ? `cambio ${a.cambio.toLowerCase()}` : ""]
      .filter(Boolean).join(", ");
    const prezzo = a.prezzo !== undefined
      ? `Prezzo: ${formatEuro(a.prezzo)}.`
      : "Il prezzo di questa auto non è nel listino che ho: preferisco non darle un numero sbagliato, glielo dice il venditore.";
    return [`Ho trovato la ${descriviAuto(a)}${dettagli ? `: ${dettagli}` : ""}.`, prezzo, a.link ? `Annuncio: ${a.link}` : ""]
      .filter(Boolean).join("\n");
  },

  nonDisponibile: (a: Auto) =>
    `La ${descriviAuto(a)} ${a.stato === "Venduta" ? "risulta già venduta" : "al momento risulta prenotata"}. Se vuole le cerco un'altra auto: mi scriva marca e modello.`,

  sceltaAuto(auto: Auto[], altre: boolean): string {
    const righe = auto.map((a, i) => `${i + 1}) ${descriviAuto(a)}${a.prezzo !== undefined ? `, ${formatEuro(a.prezzo)}` : ""}`);
    return `Ho trovato più auto:\n${righe.join("\n")}\n${altre ? "Ne ho anche altre: se non è tra queste mi scriva modello e anno.\n" : ""}Quale le interessa? Risponda con il numero.`;
  },

  nonPiuDisponibile: "Questa auto nel frattempo non è più disponibile. Le cerco un'altra auto? Mi scriva marca e modello.",
  orarioPassato: "Quell'orario ormai è passato. Le propongo orari nuovi.",

  chiediPermuta: "Ha un'auto da dare in permuta? Se sì, mi scriva marca, modello, anno e chilometri.",
  chiediDettagliPermuta: "Mi scrive marca, modello, anno e chilometri dell'auto da dare in permuta?",
  permutaRegistrata: "Grazie. La valutazione la fa il venditore vedendo l'auto.",

  chiediFinanziamento: "Le interessa un finanziamento?",
  finanziamentoNonPrevisto: "Per questa auto il listino non prevede il finanziamento: il venditore le dirà se ci sono alternative.",
  finanziamentoSi: "Bene: rate e condizioni gliele spiega il venditore, io non posso calcolarle.",
  finanziamentoNo: "Va bene.",

  chiediNome: "Come si chiama? Mi serve per la prenotazione.",

  proponiOrari: (venditore: string, orari: string[]) =>
    `Posso fissarle una visita in concessionaria con ${venditore}:\n${orari.map((o, i) => `${i + 1}) ${o}`).join("\n")}\nRisponda con il numero. Se non le va bene nessun orario, scriva ALTRO e la ricontatta il venditore.`,

  confermato: (quando: string, concessionaria: string, indirizzo: string, promemoria: boolean) =>
    `Fatto: la aspettiamo ${quando} da ${concessionaria}, in ${indirizzo}.${promemoria ? " Il giorno prima le mando un promemoria." : ""} Se deve spostare la visita, mi scriva qui.`,

  nonCapito: "Non sono sicuro di aver capito. Può rispondere sì o no?",
  nonCapitoNumero: "Non ho capito quale sceglie. Risponda con il numero.",

  passaggioVenditore: (motivo: MotivoPassaggio) => ({
    persona: "Certo, la passo a un venditore: la contatterà appena possibile, in orario di apertura.",
    dubbio: "Preferisco passarla a un venditore, così non le do informazioni sbagliate. La contatterà appena possibile.",
    orario: "Va bene, il venditore la contatta per trovare un orario che le vada bene.",
    dopo_visita: "Ho girato il suo messaggio al venditore: la ricontatta appena possibile.",
    non_interessato: "Va bene, grazie per averci risposto. Se cambia idea, ci scriva qui o ci chiami.",
  })[motivo],

  stop: "Ricevuto: non le scriveremo più. Se cambia idea può richiamarci quando vuole.",

  indirizzo: (concessionaria: string, indirizzo: string) => `Siamo ${concessionaria}, in ${indirizzo}.`,

  followUp: (domanda: string) => `Le riscrivo per la sua richiesta. ${domanda}`,
};
