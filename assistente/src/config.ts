// Configurazione della concessionaria (un file JSON per cliente).
import { readFileSync } from "node:fs";
import type { Concessionaria } from "./tipi.ts";
import { leggiOrari } from "./tempo.ts";

export function leggiConcessionaria(percorso: string): Concessionaria {
  const c = JSON.parse(readFileSync(percorso, "utf8")) as Partial<Concessionaria>;
  if (!c.nome || !c.indirizzo) throw new Error(`In ${percorso} servono almeno "nome" e "indirizzo".`);
  if (c.orariApertura && !leggiOrari(c.orariApertura)) {
    throw new Error(`In ${percorso} "orariApertura" non si capisce. Esempio: "Lun-Ven 9-13, 15-19; Sab 9-13".`);
  }
  const durata = c.durataVisitaMin === undefined ? 45 : Number(c.durataVisitaMin);
  if (!Number.isInteger(durata) || durata < 10 || durata > 240) {
    throw new Error(`In ${percorso} "durataVisitaMin" deve essere un numero di minuti tra 10 e 240.`);
  }
  return { ...c, durataVisitaMin: durata } as Concessionaria;
}
