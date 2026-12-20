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
  return { durataVisitaMin: 45, ...c } as Concessionaria;
}
