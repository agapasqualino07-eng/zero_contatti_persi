// Report mensile per il concessionario, calcolato dal registro degli eventi.
// Contiene solo quello che il sistema misura davvero; le auto vendute le dichiara il concessionario.
import type { Concessionaria, Evento } from "./tipi.ts";
import type { RisultatoAudit } from "./audit.ts";
import { MESI, aperto, dataBreve, dataRoma, isoInItaliano, leggiOrari, partiRoma } from "./tempo.ts";
import { durata, esc, grafico, n, pagina, pct, riquadri, tabella } from "./documento.ts";

export type Visita = { quando: Date; nome: string; auto: string; venditore: string };

export type Report = {
  mese: string;
  chiamatePerse: number;
  hannoPremuto1: number;
  /** Chiamate con tasto 1 che hanno aperto una conversazione (gli altri avevano già un venditore o una visita). */
  conversazioniDaChiamata: number;
  conversazioniWhatsapp: number;
  clientiGestiti: number;
  /** Clienti che hanno ricevuto almeno un messaggio dall'assistente. */
  clientiConRisposta: number;
  tempoMedioPrimaRispostaSec?: number;
  tempoMassimoPrimaRispostaSec?: number;
  appuntamenti: number;
  passaggiAlVenditore: number;
  /** Clienti che al messaggio di ripresa hanno detto di non essere più interessati (avvisato il venditore). */
  nonPiuInteressati: number;
  richiestePersona: number;
  stop: number;
  followUp: number;
  /** Contatti (chiamate perse e primi messaggi) arrivati a concessionaria chiusa; undefined se gli orari non sono configurati. */
  fuoriOrario?: number;
  contattiTotali: number;
  contattiPerGiorno: Array<{ giorno: number; valore: number }>;
  visite: Visita[];
};

/** Origine del consenso: dai dettagli strutturati dell'evento (con ripiego sulla descrizione degli eventi più vecchi). */
function origineConsenso(e: Evento): "chiamata" | "whatsapp" {
  if (e.dettagli?.origine === "chiamata" || e.dettagli?.origine === "whatsapp") return e.dettagli.origine;
  return String(e.dettagli?.metodo).includes("tasto 1") ? "chiamata" : "whatsapp";
}

export function reportMensile(eventi: Evento[], anno: number, mese: number, orariApertura?: string): Report {
  const inizio = dataRoma(anno, mese, 1, 0, 0);
  const fine = dataRoma(anno, mese + 1, 1, 0, 0);
  const delMese = eventi.filter((e) => e.quando >= inizio && e.quando < fine);
  const conta = (t: Evento["tipo"]) => delMese.filter((e) => e.tipo === t).length;
  const chiamate = delMese.filter((e) => e.tipo === "chiamata_persa" && e.dettagli?.audit !== true);
  const consensi = delMese.filter((e) => e.tipo === "consenso");
  const scritti = consensi.filter((e) => origineConsenso(e) === "whatsapp");

  // Tempo di prima risposta: dal consenso (tasto 1 o primo messaggio) al primo messaggio del bot.
  const primoMessaggioBot = new Map<string, Date>();
  for (const e of eventi) {
    if (e.tipo === "messaggio_bot" && e.conversazione && e.quando >= inizio && !primoMessaggioBot.has(e.conversazione)) {
      primoMessaggioBot.set(e.conversazione, e.quando);
    }
  }
  const tempi: number[] = [];
  for (const consenso of consensi) {
    const prima = consenso.conversazione ? primoMessaggioBot.get(consenso.conversazione) : undefined;
    if (prima && prima >= consenso.quando) tempi.push((prima.getTime() - consenso.quando.getTime()) / 1000);
  }

  // Contatti (chiamate perse e primi messaggi): un solo passaggio per giorno del mese e orario di apertura.
  const contatti = [...chiamate, ...scritti];
  const orario = orariApertura ? leggiOrari(orariApertura) : undefined;
  const giorniNelMese = partiRoma(dataRoma(anno, mese + 1, 0, 12, 0)).giorno;
  const contattiPerGiorno = Array.from({ length: giorniNelMese }, (_, i) => ({ giorno: i + 1, valore: 0 }));
  let fuoriOrario = 0;
  for (const e of contatti) {
    contattiPerGiorno[partiRoma(e.quando).giorno - 1].valore++;
    if (orario && !aperto(orario, e.quando)) fuoriOrario++;
  }

  const visite: Visita[] = delMese
    .filter((e) => e.tipo === "appuntamento")
    .map((e) => ({
      quando: new Date(String(e.dettagli?.inizio)),
      nome: String(e.dettagli?.nome ?? ""),
      auto: String(e.dettagli?.auto ?? ""),
      venditore: String(e.dettagli?.venditore ?? ""),
    }))
    .sort((a, b) => a.quando.getTime() - b.quando.getTime());

  return {
    mese: `${anno}-${String(mese).padStart(2, "0")}`,
    chiamatePerse: chiamate.length,
    hannoPremuto1: chiamate.filter((e) => e.dettagli?.premuto1 === true).length,
    conversazioniDaChiamata: consensi.length - scritti.length,
    conversazioniWhatsapp: scritti.length,
    clientiGestiti: consensi.length,
    clientiConRisposta: tempi.length,
    tempoMedioPrimaRispostaSec: tempi.length ? Math.round(tempi.reduce((a, b) => a + b, 0) / tempi.length) : undefined,
    tempoMassimoPrimaRispostaSec: tempi.length ? Math.round(Math.max(...tempi)) : undefined,
    appuntamenti: conta("appuntamento"),
    passaggiAlVenditore: delMese.filter((e) => e.tipo === "passaggio_venditore" && e.dettagli?.motivo !== "non_interessato").length,
    nonPiuInteressati: delMese.filter((e) => e.tipo === "passaggio_venditore" && e.dettagli?.motivo === "non_interessato").length,
    richiestePersona: conta("persona"),
    stop: conta("stop"),
    followUp: conta("follow_up"),
    fuoriOrario: orario ? fuoriOrario : undefined,
    contattiTotali: contatti.length,
    contattiPerGiorno,
    visite,
  };
}

export function reportInTesto(r: Report): string {
  return [
    `Report ${r.mese}`,
    `Chiamate perse ricevute: ${r.chiamatePerse} (di cui ${r.hannoPremuto1} hanno premuto 1)`,
    `Conversazioni iniziate su WhatsApp dal cliente: ${r.conversazioniWhatsapp}`,
    `Clienti gestiti dall'assistente: ${r.clientiGestiti}`,
    `Tempo medio di prima risposta: ${durata(r.tempoMedioPrimaRispostaSec)}`,
    `Visite fissate: ${r.appuntamenti}`,
    `Passati al venditore: ${r.passaggiAlVenditore} (di cui ${r.richiestePersona} con PERSONA)`,
    `Non più interessati: ${r.nonPiuInteressati}`,
    `Hanno scritto STOP: ${r.stop}`,
    `Follow-up inviati: ${r.followUp}`,
    "Le auto vendute le dichiari tu: non le ricaviamo dalle conversazioni.",
  ].join("\n");
}

/** Documento da mandare al concessionario (HTML stampabile; lo strumento può farne un PDF). */
export function reportHtml(r: Report, conc: Concessionaria, opz: { autoVendute?: number; audit?: RisultatoAudit } = {}) {
  const [anno, mese] = r.mese.split("-").map(Number);
  const nomeMese = `${MESI[mese - 1]} ${anno}`;
  const a = opz.audit;
  const confronto = a
    ? `<h2>Prima e dopo</h2>
${tabella(["", "Audit (prima del servizio)", `Con il servizio, ${nomeMese}`], [
  ["Periodo", `${a.giorni} giorni dal ${isoInItaliano(a.dal)}`, "mese intero"],
  ["Clienti rimasti senza risposta", `${n(a.numeriPersi)} in ${a.giorni} giorni`, `${n(r.clientiGestiti - r.clientiConRisposta)} su ${n(r.clientiGestiti)} che hanno premuto 1 o scritto`],
  ["Mai ricontattati", a.ricontattoChiamate.nonVerificabile ? "dato non disponibile" : n(a.ricontattoChiamate.mai), "vedi avvisi al venditore qui sotto"],
  ["Tempo per la prima risposta", a.ricontattoChiamate.nonVerificabile ? "dato non disponibile" : `mediana ${durata(a.ricontattoChiamate.medianaSec)}`, `media ${durata(r.tempoMedioPrimaRispostaSec)}`],
], [])}
<p class="piccolo">Le chiamate di chi non ha premuto 1 non ricevono messaggi: il venditore riceve l'avviso per richiamarle (${n(r.chiamatePerse - r.hannoPremuto1)} questo mese).</p>`
    : "";

  const corpo = `
${riquadri([
  { valore: n(r.clientiConRisposta), etichetta: "Clienti a cui l'assistente ha risposto" },
  { valore: durata(r.tempoMedioPrimaRispostaSec), etichetta: "Tempo medio di prima risposta", nota: r.tempoMassimoPrimaRispostaSec !== undefined ? `il più lento: ${durata(r.tempoMassimoPrimaRispostaSec)}` : undefined },
  { valore: n(r.appuntamenti), etichetta: "Visite fissate in agenda" },
  { valore: opz.autoVendute !== undefined ? n(opz.autoVendute) : "da indicare", etichetta: "Auto vendute a questi clienti", nota: "dichiarate dalla concessionaria" },
])}

<h2>Da dove arrivano i contatti</h2>
${tabella(["Voce", "Numero"], [
  ["Chiamate senza risposta deviate all'assistente", n(r.chiamatePerse)],
  ["  di cui hanno premuto 1 e ricevuto WhatsApp", n(r.conversazioniDaChiamata)],
  ...(r.hannoPremuto1 > r.conversazioniDaChiamata ? [["  di cui hanno premuto 1 ma erano già seguiti da un venditore (avviso al venditore)", n(r.hannoPremuto1 - r.conversazioniDaChiamata)]] : []),
  ["  di cui non hanno premuto 1 (avviso al venditore)", n(r.chiamatePerse - r.hannoPremuto1)],
  ["Clienti che hanno scritto per primi su WhatsApp", n(r.conversazioniWhatsapp)],
  ...(r.fuoriOrario !== undefined ? [["Contatti arrivati a concessionaria chiusa", `${n(r.fuoriOrario)} (${pct(r.fuoriOrario, r.contattiTotali)})`]] : []),
], [1])}
${grafico(`Contatti giorno per giorno, ${nomeMese}`, r.contattiPerGiorno.map((d) => ({ etichetta: String(d.giorno), valore: d.valore })), "Contatti ricevuti per ciascun giorno del mese")}

<h2>Cosa è successo dopo</h2>
${tabella(["Voce", "Numero"], [
  ["Visite fissate", n(r.appuntamenti)],
  ["Passati a un venditore", n(r.passaggiAlVenditore)],
  ["  di cui perché il cliente ha chiesto una persona", n(r.richiestePersona)],
  ["Messaggi di ripresa inviati a chi non rispondeva (massimo 3 a cliente)", n(r.followUp)],
  ["Hanno risposto di non essere più interessati (avvisato il venditore)", n(r.nonPiuInteressati)],
  ["Clienti che hanno chiesto di non ricevere messaggi (STOP)", n(r.stop)],
], [1])}

${r.visite.length ? `<h2>Visite fissate</h2>
${tabella(["Quando", "Cliente", "Auto", "Venditore"], r.visite.map((v) => [dataBreve(v.quando), v.nome || "non indicato", v.auto || "non indicata", v.venditore]))}` : ""}

${confronto}

<h2>Come leggere questi numeri</h2>
<ul>
  <li>Il tempo di risposta va dal momento in cui il cliente preme 1 o scrive, al primo messaggio dell'assistente.</li>
  <li>Le auto vendute non si ricavano dalle conversazioni: le indica la concessionaria. Senza questo dato il report non calcola il ritorno economico.</li>
  <li>Ne parliamo nella call mensile di 20 minuti.</li>
</ul>
<footer>Zero contatti persi · Report di ${nomeMese} per ${esc(conc.nome)}</footer>`;
  return pagina(`Report di ${nomeMese}`, conc.nome, corpo);
}
