// Report mensile per il concessionario, calcolato dal registro degli eventi.
import type { Evento } from "./tipi.ts";
import { partiRoma } from "./tempo.ts";

export type Report = {
  mese: string;
  chiamatePerse: number;
  hannoPremuto1: number;
  conversazioniWhatsapp: number;
  clientiGestiti: number;
  tempoMedioPrimaRispostaSec?: number;
  appuntamenti: number;
  passaggiAlVenditore: number;
  richiestePersona: number;
  stop: number;
  followUp: number;
};

export function reportMensile(eventi: Evento[], anno: number, mese: number): Report {
  const delMese = eventi.filter((e) => {
    const p = partiRoma(e.quando);
    return p.anno === anno && p.mese === mese;
  });
  const conta = (t: Evento["tipo"]) => delMese.filter((e) => e.tipo === t).length;
  const chiamate = delMese.filter((e) => e.tipo === "chiamata_persa");

  // Tempo di prima risposta: dal consenso (tasto 1 o primo messaggio) al primo messaggio del bot.
  const tempi: number[] = [];
  for (const consenso of delMese.filter((e) => e.tipo === "consenso")) {
    const prima = eventi.find((e) => e.tipo === "messaggio_bot" && e.conversazione === consenso.conversazione && e.quando >= consenso.quando);
    if (prima) tempi.push((prima.quando.getTime() - consenso.quando.getTime()) / 1000);
  }

  return {
    mese: `${anno}-${String(mese).padStart(2, "0")}`,
    chiamatePerse: chiamate.length,
    hannoPremuto1: chiamate.filter((e) => e.dettagli?.premuto1 === true).length,
    conversazioniWhatsapp: delMese.filter((e) => e.tipo === "consenso" && String(e.dettagli?.metodo).includes("scritto")).length,
    clientiGestiti: conta("consenso"),
    tempoMedioPrimaRispostaSec: tempi.length ? Math.round(tempi.reduce((a, b) => a + b, 0) / tempi.length) : undefined,
    appuntamenti: conta("appuntamento"),
    passaggiAlVenditore: conta("passaggio_venditore"),
    richiestePersona: conta("persona"),
    stop: conta("stop"),
    followUp: conta("follow_up"),
  };
}

export function reportInTesto(r: Report): string {
  return [
    `Report ${r.mese}`,
    `Chiamate perse ricevute: ${r.chiamatePerse} (di cui ${r.hannoPremuto1} hanno premuto 1)`,
    `Conversazioni iniziate su WhatsApp dal cliente: ${r.conversazioniWhatsapp}`,
    `Clienti gestiti dall'assistente: ${r.clientiGestiti}`,
    `Tempo medio di prima risposta: ${r.tempoMedioPrimaRispostaSec !== undefined ? `${r.tempoMedioPrimaRispostaSec} secondi` : "nessun dato"}`,
    `Visite fissate: ${r.appuntamenti}`,
    `Passati al venditore: ${r.passaggiAlVenditore} (di cui ${r.richiestePersona} con PERSONA)`,
    `Hanno scritto STOP: ${r.stop}`,
    `Follow-up inviati: ${r.followUp}`,
    "Le auto vendute le dichiari tu: non le ricaviamo dalle conversazioni.",
  ].join("\n");
}
