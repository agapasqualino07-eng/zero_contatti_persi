// Interfacce verso i fornitori esterni. Il motore parla solo con queste:
// quando sceglieremo telefonia, WhatsApp e agenda, scriveremo un adattatore per ognuna
// senza toccare la logica della conversazione.
import type { Fascia, Venditore } from "./tipi.ts";

/** Template da far approvare a Meta. I testi proposti sono in messaggi.ts. */
export type NomeTemplate = "primo_contatto" | "ripresa_contatto" | "promemoria_visita";

export interface WhatsApp {
  /** Messaggio con template approvato: obbligatorio per scrivere per primi o fuori dalla finestra di 24 ore. */
  inviaTemplate(a: string, nome: NomeTemplate, parametri: string[]): Promise<void>;
  /** Testo libero: solo entro 24 ore dall'ultimo messaggio del cliente. */
  inviaTesto(a: string, testo: string): Promise<void>;
}

export interface Agenda {
  occupato(venditore: Venditore, da: Date, a: Date): Promise<Fascia[]>;
  creaVisita(venditore: Venditore, fascia: Fascia, titolo: string, descrizione: string): Promise<string>;
}

export interface Avvisi {
  /** Avviso al venditore (riepilogo cliente, chiamata persa, messaggi da girare). */
  avvisaVenditore(venditore: Venditore | undefined, testo: string): Promise<void>;
}

// ---------- Versioni finte, per simulatore e test ----------

export type Uscita =
  | { tipo: "template"; a: string; nome: NomeTemplate; parametri: string[]; testo: string }
  | { tipo: "testo"; a: string; testo: string }
  | { tipo: "avviso"; venditore: string; testo: string }
  | { tipo: "visita"; venditore: string; fascia: Fascia; titolo: string; descrizione: string };

export class Registro {
  uscite: Uscita[] = [];
  ascoltatore?: (u: Uscita) => void;
  aggiungi(u: Uscita) {
    this.uscite.push(u);
    this.ascoltatore?.(u);
  }
  svuota() {
    const tutte = this.uscite;
    this.uscite = [];
    return tutte;
  }
}

export function whatsappFinto(registro: Registro, testoTemplate: (nome: NomeTemplate, p: string[]) => string): WhatsApp {
  return {
    async inviaTemplate(a, nome, parametri) {
      registro.aggiungi({ tipo: "template", a, nome, parametri, testo: testoTemplate(nome, parametri) });
    },
    async inviaTesto(a, testo) {
      registro.aggiungi({ tipo: "testo", a, testo });
    },
  };
}

export function agendaFinta(registro: Registro, occupatoIniziale: Record<string, Fascia[]> = {}): Agenda {
  const occupato = new Map(Object.entries(occupatoIniziale));
  let n = 0;
  return {
    async occupato(v, da, a) {
      return (occupato.get(v.nome) ?? []).filter((f) => f.fine > da && f.inizio < a);
    },
    async creaVisita(v, fascia, titolo, descrizione) {
      occupato.set(v.nome, [...(occupato.get(v.nome) ?? []), fascia]);
      registro.aggiungi({ tipo: "visita", venditore: v.nome, fascia, titolo, descrizione });
      return `evento-${++n}`;
    },
  };
}

export function avvisiFinti(registro: Registro): Avvisi {
  return {
    async avvisaVenditore(v, testo) {
      registro.aggiungi({ tipo: "avviso", venditore: v?.nome ?? "(nessun venditore)", testo });
    },
  };
}
