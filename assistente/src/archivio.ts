// Registro degli eventi su file, una riga JSON per evento (formato JSONL).
// Per l'MVP basta un file; in produzione andrà in un database in UE.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Evento } from "./tipi.ts";

export function aggiungiEvento(percorso: string, e: Evento) {
  mkdirSync(dirname(percorso), { recursive: true });
  appendFileSync(percorso, JSON.stringify(e) + "\n", "utf8");
}

export function leggiEventi(percorso: string): Evento[] {
  if (!existsSync(percorso)) throw new Error(`File eventi non trovato: ${percorso}`);
  return readFileSync(percorso, "utf8")
    .split("\n")
    .filter((r) => r.trim())
    .map((r, i) => {
      try {
        const e = JSON.parse(r) as Evento & { quando: string };
        return { ...e, quando: new Date(e.quando) };
      } catch {
        throw new Error(`Riga ${i + 1} del file eventi non leggibile.`);
      }
    });
}
