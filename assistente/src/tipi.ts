// Tipi condivisi. Le "Note interne" del listino non compaiono qui di proposito:
// non vengono nemmeno lette dal file, così non possono finire in un messaggio.

export type StatoAuto = "Disponibile" | "Prenotata" | "Venduta";

export type Auto = {
  codice: string;
  stato: StatoAuto;
  marca: string;
  modello: string;
  versione: string;
  anno?: number;
  km?: number;
  alimentazione: string;
  cambio: string;
  prezzo?: number;
  finanziabile?: boolean;
  link?: string;
  venditore?: string;
};

export type Venditore = {
  nome: string;
  telefono: string;
  orari: string;
};

export type Listino = {
  auto: Auto[];
  venditori: Venditore[];
  /** Righe scartate in lettura, con il motivo: servono per dire al concessionario cosa sistemare. */
  avvisi: string[];
};

export type Concessionaria = {
  nome: string;
  indirizzo: string;
  /** Durata della visita in minuti. */
  durataVisitaMin: number;
  /** Orari di apertura, es. "Lun-Ven 9-13, 15-19; Sab 9-13". Servono per dire quanti contatti arrivano a banco chiuso. */
  orariApertura?: string;
};

export type Fase =
  | "auto"
  | "scegli_auto"
  | "permuta"
  | "permuta_dettagli"
  | "finanziamento"
  | "nome"
  | "appuntamento"
  | "confermato"
  | "venditore" // il venditore ha la chat, o il cliente ha chiesto PERSONA: il bot tace
  | "stop" // il cliente ha scritto STOP: il bot tace
  | "chiusa"; // il cliente ha detto che non gli interessa più: il bot tace, i messaggi vanno al venditore

export type Fascia = { inizio: Date; fine: Date };

export type Conversazione = {
  id: string;
  telefono: string;
  nome?: string;
  origine: "chiamata" | "whatsapp";
  fase: Fase;
  aperta: Date;
  ultimoMessaggioCliente?: Date;
  ultimoMessaggioBot?: Date;
  autoScelta?: string; // codice
  opzioniAuto?: string[]; // codici proposti quando la ricerca trova più auto
  permuta?: boolean;
  permutaDettagli?: string;
  finanziamento?: boolean;
  orariProposti?: Fascia[];
  /** Il venditore con cui sono stati proposti gli orari: la visita si prenota con lui. */
  venditoreProposto?: string;
  /** Mandato il template di ripresa: la prossima risposta dice se il cliente è ancora interessato. */
  attesaRipresa?: boolean;
  appuntamento?: Fascia & { venditore: string; idEvento: string; promemoriaAlle?: Date };
  promemoriaInviato?: boolean;
  followUp: number;
  tentativiFalliti: number;
};

export type TipoEvento =
  | "chiamata_persa"
  | "consenso"
  | "messaggio_cliente"
  | "messaggio_bot"
  | "stop"
  | "persona"
  | "passaggio_venditore"
  | "presa_in_carico"
  | "appuntamento"
  | "follow_up"
  | "promemoria";

export type Evento = {
  quando: Date;
  tipo: TipoEvento;
  telefono: string;
  conversazione?: string;
  dettagli?: Record<string, string | number | boolean>;
};
