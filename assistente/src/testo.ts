// Pulizia del testo e riconoscimento di risposte semplici (sì, no, numeri).

export function normalizza(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function parole(s: string): string[] {
  const n = normalizza(s);
  return n ? n.split(" ") : [];
}

const SI = new Set(["si", "certo", "ok", "okay", "esatto", "volentieri", "sicuro", "sicuramente", "ovvio", "magari", "yes", "va", "bene"]);
const NO = new Set(["no", "nessuna", "nessuno", "niente", "nulla", "non", "macche"]);

/** true = sì, false = no, undefined = non si capisce. */
export function siNo(s: string): boolean | undefined {
  const p = parole(s);
  if (p.length === 0) return undefined;
  const primo = p[0];
  if (NO.has(primo)) return false;
  if (SI.has(primo)) return true;
  if (p.length <= 3) {
    if (p.some((x) => NO.has(x))) return false;
    if (p.some((x) => SI.has(x))) return true;
  }
  return undefined;
}

/** Numero scritto da solo (1, "2", "il 2", "la seconda"). */
export function sceltaNumero(s: string, max: number): number | undefined {
  const p = parole(s);
  const ordinali: Record<string, number> = { prima: 1, primo: 1, seconda: 2, secondo: 2, terza: 3, terzo: 3 };
  for (const x of p) {
    const n = /^\d+$/.test(x) ? Number(x) : ordinali[x];
    if (n !== undefined && n >= 1 && n <= max) return n;
  }
  return undefined;
}

export function comando(s: string): "stop" | "persona" | undefined {
  const n = normalizza(s);
  if (["stop", "basta", "cancellami", "non scrivetemi piu"].includes(n)) return "stop";
  if (["persona", "operatore", "venditore", "voglio parlare con una persona", "parlare con una persona"].includes(n)) return "persona";
  return undefined;
}

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
export const formatEuro = (n: number) => euro.format(n);
const migliaia = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
export const formatKm = (n: number) => `${migliaia.format(n)} km`;
