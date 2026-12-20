// Orari in fuso Europe/Rome, lettura della colonna "Giorni e orari" e scelta delle fasce da proporre.
import type { Fascia } from "./tipi.ts";
import { senzaAccenti } from "./testo.ts";

const FUSO = "Europe/Rome";
const MIN = 60_000;

const fmtParti = new Intl.DateTimeFormat("en-GB", {
  timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export type PartiRoma = { anno: number; mese: number; giorno: number; ora: number; minuto: number; giornoSettimana: number };

export function partiRoma(d: Date): PartiRoma {
  const p: Record<string, number> = {};
  for (const x of fmtParti.formatToParts(d)) if (x.type !== "literal") p[x.type] = Number(x.value);
  const giornoSettimana = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
  return { anno: p.year, mese: p.month, giorno: p.day, ora: p.hour, minuto: p.minute, giornoSettimana };
}

/** Crea la data corrispondente all'ora locale di Roma indicata (gestisce ora legale e solare). */
export function dataRoma(anno: number, mese: number, giorno: number, ora: number, minuto: number): Date {
  const voluto = Date.UTC(anno, mese - 1, giorno, ora, minuto);
  let t = voluto;
  for (let i = 0; i < 2; i++) {
    const p = partiRoma(new Date(t));
    const visto = Date.UTC(p.anno, p.mese - 1, p.giorno, p.ora, p.minuto);
    t += voluto - visto;
  }
  return new Date(t);
}

const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

const due = (x: number) => String(x).padStart(2, "0");

/** Es. "21/12 alle 10:30" */
export function dataBreve(d: Date): string {
  const p = partiRoma(d);
  return `${due(p.giorno)}/${due(p.mese)} alle ${p.ora}:${due(p.minuto)}`;
}

/** Es. "2026-12-21" (giorno di Roma) */
export function dataIso(d: Date): string {
  const p = partiRoma(d);
  return `${p.anno}-${due(p.mese)}-${due(p.giorno)}`;
}

/** "2026-12-21" -> "21/12/2026" */
export const isoInItaliano = (iso: string) => iso.split("-").reverse().join("/");

/** Es. "sabato 21 dicembre alle 10:30" */
export function descriviData(d: Date): string {
  const p = partiRoma(d);
  return `${GIORNI[p.giornoSettimana]} ${p.giorno} ${MESI[p.mese - 1]} alle ${p.ora}:${String(p.minuto).padStart(2, "0")}`;
}

// ---------- Orari dei venditori ----------

/** Per ogni giorno della settimana (0 = domenica) le fasce in minuti dalla mezzanotte. */
export type OrarioSettimanale = Map<number, Array<[number, number]>>;

const SIGLE: Record<string, number> = { dom: 0, lun: 1, mar: 2, mer: 3, gio: 4, ven: 5, sab: 6 };

/**
 * Legge testi come "Lun-Sab 9:00-19:00" oppure "Lun-Ven 9-13, 15-19; Sab 9-13".
 * Restituisce undefined se il testo non si capisce: in quel caso il bot non propone orari
 * e passa il cliente al venditore.
 */
export function leggiOrari(testo: string): OrarioSettimanale | undefined {
  const risultato: OrarioSettimanale = new Map();
  for (const segmento of gruppiDiGiorni(senzaAccenti(testo))) {
    const primaCifra = segmento.search(/\d/);
    if (primaCifra < 0) continue;
    const parteGiorni = segmento.slice(0, primaCifra);
    const parteOre = segmento.slice(primaCifra);

    const giorni = new Set<number>();
    if (/(?<![a-z])(tutti i giorni|tutta la settimana|sempre)(?![a-z])/.test(parteGiorni)) {
      for (let g = 0; g < 7; g++) giorni.add(g);
    }
    // Solo parole intere: "giorni" non è giovedì, "eventi" non è venerdì.
    const reGiorni = /(?<![a-z])(lun|mar|mer|gio|ven|sab|dom)[a-z]*\.?(?![a-z])\s*(?:-\s*(lun|mar|mer|gio|ven|sab|dom)[a-z]*\.?(?![a-z]))?/g;
    for (const m of parteGiorni.matchAll(reGiorni)) {
      if (!giornoValido(m[0])) continue;
      const da = SIGLE[m[1]];
      const a = m[2] ? SIGLE[m[2]] : da;
      for (let g = da; ; g = (g + 1) % 7) {
        giorni.add(g);
        if (g === a) break;
      }
    }
    const fasce: Array<[number, number]> = [];
    const reOre = /(\d{1,2})(?:[:.](\d{2}))?\s*-\s*(\d{1,2})(?:[:.](\d{2}))?/g;
    for (const m of parteOre.matchAll(reOre)) {
      const inizio = Number(m[1]) * 60 + Number(m[2] ?? 0);
      const fine = Number(m[3]) * 60 + Number(m[4] ?? 0);
      if (inizio < fine && fine <= 24 * 60) fasce.push([inizio, fine]);
    }
    if (giorni.size === 0 || fasce.length === 0) return undefined;
    for (const g of giorni) risultato.set(g, [...(risultato.get(g) ?? []), ...fasce]);
  }
  return risultato.size > 0 ? risultato : undefined;
}

/**
 * Accetta il nome del giorno o un suo inizio di almeno 3 lettere ("lun", "giov", "merc", "lunedi"),
 * ma non parole che iniziano allo stesso modo ("marmo", "domani").
 */
function giornoValido(token: string): boolean {
  const NOMI = ["lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica"];
  return token.split("-").every((t) => {
    const x = t.trim().replace(/\.$/, "");
    return x.length >= 3 && NOMI.some((nome) => nome.startsWith(x));
  });
}

/** La concessionaria (o il venditore) è aperta in quel momento? */
export function aperto(orario: OrarioSettimanale, d: Date): boolean {
  const p = partiRoma(d);
  const m = p.ora * 60 + p.minuto;
  return (orario.get(p.giornoSettimana) ?? []).some(([a, b]) => m >= a && m < b);
}

/**
 * Divide il testo in gruppi "giorni + orari". Una virgola seguita da un giorno apre un gruppo nuovo
 * se il gruppo corrente ha già i suoi orari o è un giorno di chiusura:
 * "Lun-Ven 9-13, 15-19, Sab 9-13" -> 2 gruppi; "Lun chiuso, Mar-Sab 9-19" -> 2 gruppi (il primo senza orari, ignorato);
 * "Lun, Mer, Ven 9-13" -> 1 gruppo.
 */
function gruppiDiGiorni(testo: string): string[] {
  const gruppi: string[] = [];
  for (const blocco of testo.split(/[;\n]/)) {
    let corrente = "";
    for (const parte of blocco.split(",")) {
      const iniziaConGiorno = /^\s*(lun|mar|mer|gio|ven|sab|dom|tutti)/.test(parte);
      if (corrente && iniziaConGiorno && (/\d/.test(corrente) || /chius/.test(corrente))) {
        gruppi.push(corrente);
        corrente = parte;
      } else {
        corrente = corrente ? `${corrente},${parte}` : parte;
      }
    }
    if (corrente) gruppi.push(corrente);
  }
  return gruppi;
}

const sovrapposte = (a: Fascia, b: Fascia) => a.inizio < b.fine && b.inizio < a.fine;

/**
 * Sceglie due fasce libere: la prima disponibile (almeno `anticipoMin` da adesso)
 * e la prima di un giorno diverso, così il cliente ha una scelta vera.
 */
export function proponiOrari(
  ora: Date,
  orario: OrarioSettimanale,
  occupato: Fascia[],
  durataMin: number,
  anticipoMin = 120,
  giorniAvanti = 10,
): Fascia[] {
  const inizioRicerca = new Date(Math.ceil((ora.getTime() + anticipoMin * MIN) / (30 * MIN)) * 30 * MIN);
  let primo: Fascia | undefined;
  let giornoPrimo = -1;
  let ripiego: Fascia | undefined; // stesso giorno del primo, almeno 3 ore dopo
  const oggi = partiRoma(ora);
  for (let d = 0; d <= giorniAvanti; d++) {
    const giornata = dataRoma(oggi.anno, oggi.mese, oggi.giorno + d, 12, 0); // mezzogiorno: evita salti d'ora
    const p = partiRoma(giornata);
    for (const [da, a] of orario.get(p.giornoSettimana) ?? []) {
      for (let m = da; m + durataMin <= a; m += 30) {
        const inizio = dataRoma(p.anno, p.mese, p.giorno, Math.floor(m / 60), m % 60);
        const fascia = { inizio, fine: new Date(inizio.getTime() + durataMin * MIN) };
        if (inizio < inizioRicerca) continue;
        if (occupato.some((o) => sovrapposte(o, fascia))) continue;
        if (!primo) {
          primo = fascia;
          giornoPrimo = d;
        } else if (d !== giornoPrimo) {
          return [primo, fascia]; // la prima fascia di un giorno diverso: basta così
        } else if (!ripiego && inizio.getTime() >= primo.inizio.getTime() + 3 * 60 * MIN) {
          ripiego = fascia;
        }
      }
    }
  }
  if (!primo) return [];
  return ripiego ? [primo, ripiego] : [primo];
}
