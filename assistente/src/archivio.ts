// Registro degli eventi su file, una riga JSON per evento (formato JSONL).
// Per l'MVP basta un file; in produzione andrà in un database in UE.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Evento } from "./tipi.ts";

export function aggiungiEvento(percorso: string, e: Evento) {
  mkdirSync(dirname(percorso), { recursive: true });
  appendFileSync(percorso, JSON.stringify(e) + "\n", "utf8");
}

/**
 * Legge il file degli eventi. Una riga rovinata (per esempio l'ultima, se il programma si è fermato mentre scriveva)
 * viene saltata e segnalata in `avvisi`, così il report si può comunque fare.
 */
export function leggiEventi(percorso: string, avvisi: string[] = []): Evento[] {
  if (!existsSync(percorso)) throw new Error(`File eventi non trovato: ${percorso}`);
  const eventi: Evento[] = [];
  readFileSync(percorso, "utf8").split("\n").forEach((r, i) => {
    if (!r.trim()) return;
    try {
      const e = JSON.parse(r) as Evento & { quando: string };
      const quando = new Date(e.quando);
      if (Number.isNaN(quando.getTime()) || typeof e.tipo !== "string") throw new Error();
      eventi.push({ ...e, quando });
    } catch {
      avvisi.push(`Riga ${i + 1} del file eventi non leggibile: saltata.`);
    }
  });
  return eventi;
}
