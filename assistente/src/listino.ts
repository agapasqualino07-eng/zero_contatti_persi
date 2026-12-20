// Lettura dell'Excel "parco auto" consegnato dal concessionario
// (stesso formato di risorse/parco-auto-zero-contatti-persi.xlsx).
import readXlsxFile from "read-excel-file/node";
import type { Auto, Listino, StatoAuto, Venditore } from "./tipi.ts";
import { normalizza } from "./testo.ts";

type Cella = string | number | boolean | Date | null | undefined;

const testo = (c: Cella) => (c === null || c === undefined ? "" : String(c).trim());

function numero(c: Cella): number | undefined {
  if (typeof c === "number") return Number.isFinite(c) ? c : undefined;
  const t = testo(c).replace(/€|eur|km|\s/gi, "");
  if (!t) return undefined;
  // "12.900" o "12.900,50" all'italiana
  const n = Number(t.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

function siNoCella(c: Cella): boolean | undefined {
  const n = normalizza(testo(c));
  if (n === "si") return true;
  if (n === "no") return false;
  return undefined;
}

const STATI: StatoAuto[] = ["Disponibile", "Prenotata", "Venduta"];

/** Trova le colonne per nome (all'inizio dell'intestazione), così l'ordine delle colonne non conta. */
function indiceColonne(intestazione: Cella[], nomi: Record<string, string>) {
  const norm = intestazione.map((h) => normalizza(testo(h)));
  const idx: Record<string, number> = {};
  for (const [chiave, nome] of Object.entries(nomi)) {
    idx[chiave] = norm.findIndex((h) => h.startsWith(normalizza(nome)));
  }
  return idx;
}

const eEsempio = (s: string) => s.toUpperCase().startsWith("ESEMPIO");

export function listinoDaRighe(righeAuto: Cella[][], righeVenditori: Cella[][]): Listino {
  const avvisi: string[] = [];

  const [hv, ...rv] = righeVenditori;
  const cv = indiceColonne(hv ?? [], { nome: "Nome venditore", telefono: "Telefono WhatsApp", orari: "Giorni e orari" });
  const venditori: Venditore[] = [];
  rv.forEach((r) => {
    const nome = testo(r[cv.nome]);
    if (!nome || eEsempio(nome)) return;
    venditori.push({ nome, telefono: testo(r[cv.telefono]), orari: testo(r[cv.orari]) });
  });

  const [ha, ...ra] = righeAuto;
  const ca = indiceColonne(ha ?? [], {
    codice: "Codice interno", stato: "Stato", marca: "Marca", modello: "Modello", versione: "Versione",
    anno: "Anno", km: "Km", alimentazione: "Alimentazione", cambio: "Cambio", prezzo: "Prezzo",
    finanziabile: "Finanziabile", link: "Link annuncio", venditore: "Venditore",
  });
  const mancanti = Object.entries(ca).filter(([, i]) => i < 0).map(([k]) => k);
  if (mancanti.includes("marca") || mancanti.includes("modello") || mancanti.includes("stato")) {
    throw new Error(`Il foglio «Parco auto» non ha le colonne attese (mancano: ${mancanti.join(", ")}).`);
  }

  const auto: Auto[] = [];
  ra.forEach((r, i) => {
    const riga = i + 2;
    const codice = testo(r[ca.codice]) || `riga-${riga}`;
    const marca = testo(r[ca.marca]);
    const modello = testo(r[ca.modello]);
    if (eEsempio(codice)) return;
    if (!marca && !modello) return; // riga vuota
    const stato = STATI.find((s) => normalizza(s) === normalizza(testo(r[ca.stato])));
    if (!stato) {
      avvisi.push(`Riga ${riga} (${marca} ${modello}): stato mancante o non valido, l'auto non viene proposta.`);
      return;
    }
    const prezzo = ca.prezzo >= 0 ? numero(r[ca.prezzo]) : undefined;
    if (ca.prezzo >= 0 && testo(r[ca.prezzo]) && prezzo === undefined) {
      avvisi.push(`Riga ${riga} (${marca} ${modello}): prezzo non leggibile, l'assistente non lo comunica.`);
    }
    const venditore = testo(r[ca.venditore]);
    auto.push({
      codice, stato, marca, modello,
      versione: testo(r[ca.versione]),
      anno: numero(r[ca.anno]),
      km: numero(r[ca.km]),
      alimentazione: testo(r[ca.alimentazione]),
      cambio: testo(r[ca.cambio]),
      prezzo: prezzo !== undefined && prezzo > 0 ? prezzo : undefined,
      finanziabile: siNoCella(r[ca.finanziabile]),
      link: testo(r[ca.link]) || undefined,
      venditore: venditore && !eEsempio(venditore) ? venditore : undefined,
    });
    if (venditore && !eEsempio(venditore) && !venditori.some((v) => v.nome === venditore)) {
      avvisi.push(`Riga ${riga} (${marca} ${modello}): il venditore «${venditore}» non è nel foglio Venditori.`);
    }
  });

  if (venditori.length === 0) avvisi.push("Nessun venditore nel foglio «Venditori»: gli avvisi non hanno un destinatario.");
  return { auto, venditori, avvisi };
}

export async function leggiListino(percorso: string): Promise<Listino> {
  const fogli = await readXlsxFile(percorso);
  const trova = (nome: string) => fogli.find((f) => f.sheet === nome)?.data as Cella[][] | undefined;
  const parco = trova("Parco auto");
  if (!parco) throw new Error("Nel file manca il foglio «Parco auto».");
  return listinoDaRighe(parco, trova("Venditori") ?? []);
}

// ---------- Ricerca ----------

export function descriviAuto(a: Auto): string {
  return [a.marca, a.modello, a.versione].filter(Boolean).join(" ") + (a.anno ? ` del ${a.anno}` : "");
}

/**
 * Cerca nel listino le auto citate dal cliente. Conta solo marca e modello scritti nel file:
 * se il cliente scrive "una Golf", trova le Golf; se scrive "Volkswagen", trova tutte le Volkswagen.
 */
export function cercaAuto(listino: Listino, messaggio: string): Auto[] {
  const msg = ` ${normalizza(messaggio)} `;
  const contiene = (s: string) => {
    const n = normalizza(s);
    return n.length > 0 && msg.includes(` ${n} `);
  };
  const perModello = listino.auto.filter((a) => contiene(a.modello));
  const conMarca = perModello.filter((a) => contiene(a.marca));
  const trovate = perModello.length > 0
    ? (conMarca.length > 0 ? conMarca : perModello)
    : listino.auto.filter((a) => contiene(a.marca));
  // Se il cliente nomina anche l'anno o la versione, restringe.
  const conAnno = trovate.filter((a) => a.anno && msg.includes(` ${a.anno} `));
  return conAnno.length > 0 ? conAnno : trovate;
}
