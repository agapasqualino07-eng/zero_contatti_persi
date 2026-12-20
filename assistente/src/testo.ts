// Pulizia del testo e riconoscimento di risposte semplici (sì, no, numeri).

export function senzaAccenti(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizza(s: string): string {
  return senzaAccenti(s).replace(/[^a-z0-9]+/g, " ").trim();
}

/** Stesso numero scritto in modi diversi ("+39 333 1234567", "0039 333-1234567", "3331234567") -> "3331234567". */
export function normalizzaNumero(s: string): string {
  let d = s.replace(/\D/g, "");
  if (d.startsWith("0039")) d = d.slice(4);
  else if (d.startsWith("39") && d.length >= 11) d = d.slice(2);
  return d.length >= 6 ? d : "";
}

export function parole(s: string): string[] {
  const n = normalizza(s);
  return n ? n.split(" ") : [];
}

const SI = new Set(["si", "certo", "ok", "okay", "esatto", "volentieri", "sicuro", "sicuramente", "ovvio", "magari", "yes", "perfetto"]);
const NO = new Set(["no", "nessuna", "nessuno", "niente", "nulla", "macche"]);
/** Risposte incerte: non vanno registrate né come sì né come no. */
const INCERTO = /^(non (lo )?so|non saprei|non ancora|non sono sicur[oa]|forse|dipende|vediamo|ci penso|ci devo pensare|devo pensarci|boh)( |$)/;
/** Negazioni chiare che iniziano con "non". Le altre frasi con "non" ("non mi dispiacerebbe") restano incerte. */
const NO_CON_NON = /^non (grazie|mi interessa|ci interessa|mi serve|serve|ho|ce l ho|voglio|sono interessat[oa]|interessa|mi va|ne ho)( |$)/;

/** true = sì, false = no, undefined = non si capisce o il cliente è incerto. */
export function siNo(s: string): boolean | undefined {
  const n = normalizza(s);
  const p = parole(s);
  if (p.length === 0 || INCERTO.test(n)) return undefined;
  const primo = p[0];
  if (NO.has(primo) || NO_CON_NON.test(n) || n === "non") return false; // "no grazie", "non mi interessa"
  if (primo === "non") return undefined;
  if (SI.has(primo) || n.startsWith("va bene")) return true;
  if (p.length <= 3) {
    if (p.some((x) => NO.has(x))) return false;
    if (p.some((x) => SI.has(x))) return true;
  }
  return undefined;
}

const RIFIUTO = new Set(["non", "no", "troppo", "troppa", "altro", "altra", "altre", "altri", "nessuna", "nessuno"]);

/**
 * Scelta da un elenco ("1", "il 2", "la seconda", "2 grazie"). Solo messaggi brevi e senza rifiuti:
 * "la seconda costa troppo, avete altro?" non è una scelta.
 */
export function sceltaNumero(s: string, max: number): number | undefined {
  const p = parole(s);
  if (p.length === 0 || p.length > 4 || p.some((x) => RIFIUTO.has(x))) return undefined;
  const ordinali: Record<string, number> = { prima: 1, primo: 1, seconda: 2, secondo: 2, terza: 3, terzo: 3, quarta: 4, quarto: 4, quinta: 5, quinto: 5 };
  for (const x of p) {
    const n = /^\d+$/.test(x) ? Number(x) : ordinali[x];
    if (n !== undefined && n >= 1 && n <= max) return n;
  }
  return undefined;
}

/**
 * STOP e PERSONA anche dentro una frase ("Stop grazie", "per favore non scrivetemi più",
 * "vorrei parlare con un venditore"). STOP ha la precedenza.
 */
export function comando(s: string): "stop" | "persona" | undefined {
  const n = ` ${normalizza(s)} `;
  const p = parole(s);
  // "stop" da solo o in un messaggio breve, ma non "start stop" (è un accessorio dell'auto)
  if (p.includes("stop") && !p.includes("start") && p.length <= 4) return "stop";
  if (/ (cancellami|cancellatemi|disiscrivimi|disiscrivetemi) /.test(n)) return "stop";
  if (/ non (mi )?(scrivete|scrivetemi|scrivermi|contattatemi|contattarmi)( |$)/.test(n)) return "stop";
  if (/ non (mi )?(mandate|mandatemi|inviate|inviatemi) (piu|altri|messaggi)/.test(n)) return "stop";
  if (n === " basta " || /^ basta (messaggi|scrivermi|cosi|grazie)( |$)/.test(n)) return "stop";
  if (/ (persona|operatore|umano) /.test(n) && p.length <= 6) return "persona";
  if (/ (parlare|parlo|sentire|chiamare|chiamatemi|richiamatemi|richiamami) (con )?(una |un |il |la )?(persona|venditore|venditrice|operatore|operatrice|qualcuno|responsabile|titolare)/.test(n)) return "persona";
  if (/ (richiamatemi|chiamatemi|mi richiamate|mi chiamate) /.test(n)) return "persona";
  return undefined;
}

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
export const formatEuro = (n: number) => euro.format(n);
const migliaia = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
export const formatKm = (n: number) => `${migliaia.format(n)} km`;
