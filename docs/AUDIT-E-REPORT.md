# Audit di 14 giorni e report mensile: come si fanno

Guida pratica. I comandi si lanciano dalla cartella `assistente/` (vedi `assistente/README.md` per l'installazione).

## 1. Audit gratuito di 14 giorni

Scopo: contare quanti clienti la concessionaria perde oggi, senza rispondere a nessuno, e portare in sede un report con i numeri veri.

### Da dove prendere i dati

Ci sono due strade. Si possono usare anche tutte e due.

**A. Registro chiamate del concessionario (consigliata, si può fare subito).**
Quasi tutti i centralini e molte offerte business degli operatori permettono di scaricare l'elenco delle chiamate (entrata, uscita, perse). Si chiede al concessionario di esportarlo alla fine dei 14 giorni, coprendo anche 2 o 3 giorni dopo la fine (servono a vedere se i clienti persi sono stati richiamati).
- Formato: CSV con le colonne `data;ora;numero;direzione;esito`, più `canale` se ci sono anche i messaggi WhatsApp. Esempio pronto: `assistente/modelli/registro-chiamate.csv`. L'ordine delle colonne non conta, e anche nomi simili vanno bene (es. "telefono" al posto di "numero").
- Se il file del centralino ha un formato diverso, lo si apre in Excel, si rinominano le colonne come nel modello e si salva come CSV.
- Senza le chiamate in **uscita** il report non può dire chi è stato richiamato: lo scrive in modo esplicito e fa la stima su tutti i clienti persi.
- WhatsApp: se il concessionario vuole, può segnare a mano (o esportare) i messaggi ricevuti e le risposte, con `canale` = `whatsapp`.

**B. Deviazione sul nostro numero, solo conteggio.**
Il concessionario imposta la deviazione su mancata risposta verso il numero virtuale, e il sistema gira in `modalita: "audit"`: registra le chiamate deviate e non manda niente a nessuno. Serve il numero virtuale, quindi un fornitore di telefonia già scelto. Da decidere ancora: cosa sente il cliente durante l'audit (per esempio un messaggio del tipo "la richiameremo al più presto"). Con questa strada si sa quante chiamate restano senza risposta, ma non se poi sono state richiamate, a meno di aggiungere anche il registro A.

### Il comando

```bash
npm run audit -- --chiamate registro.csv --concessionaria concessionaria.json --dal 2027-01-11 --margine 1800 --pdf
```

- `--concessionaria`: file JSON con `nome`, `indirizzo`, `orariApertura` (es. `"Lun-Ven 9-13, 15-19; Sab 9-13"`). Esempio: `assistente/demo/concessionaria-demo.json`.
- `--margine`: margine medio per auto **detto dal concessionario**. Se manca si usa 1.800 € e il report dice che è un valore di esempio.
- `--appuntamento`, `--presentazione`, `--acquisto`: le percentuali della stima (default 15, 75, 40, le stesse del calcolatore del sito).
- `--elenco`: aggiunge l'elenco dei numeri mai richiamati. È utile al concessionario (li può richiamare subito), ma contiene dati personali: si stampa solo per lui e non si manda in giro.
- `--eventi`: file degli eventi della strada B.

Escono tre file: `audit-<data>.html`, `audit-<data>.pdf` (da stampare o mandare) e `audit-<data>.json` (il riepilogo senza numeri di telefono, che serve dopo per il confronto nel report mensile).

### Cosa c'è nel report di audit

Chiamate ricevute e senza risposta, clienti diversi persi, quanti a concessionaria chiusa, grafici per giorno, fascia oraria e giorno della settimana, tempi di richiamata (entro 10 minuti, entro 1 ora, oltre, mai), messaggi WhatsApp se ci sono, e la stima prudente di auto e margine al mese, con le ipotesi scritte in chiaro.

Prova con dati inventati: `npm run demo:listino && npm run demo:dati`, poi il comando qui sopra con `--chiamate demo/registro-demo.csv --concessionaria demo/concessionaria-demo.json --dal 2027-01-11`.

## 2. Report mensile da mandare al cliente

Si calcola dagli eventi che l'assistente registra (file JSONL; in produzione sarà un database in UE).

```bash
npm run report -- --eventi eventi.jsonl --concessionaria concessionaria.json --mese 2027-02 --vendute 3 --audit audit-2027-01-11.json --pdf
```

- `--vendute`: auto vendute ai clienti gestiti, **dichiarate dal concessionario**. Il sistema non le ricava da solo. Si chiedono prima della call mensile.
- `--audit`: aggiunge la tabella "prima e dopo" con i numeri dell'audit.

Nel report: clienti a cui l'assistente ha risposto, tempo medio di prima risposta, visite fissate (con elenco), auto vendute dichiarate, da dove arrivano i contatti (chiamate con e senza tasto 1, WhatsApp, a concessionaria chiusa), cosa è successo dopo (visite, passaggi al venditore, PERSONA, follow-up, STOP), grafico giorno per giorno e confronto con l'audit.

Il report non inventa niente: ciò che il sistema non misura è indicato come dichiarato dal concessionario o come non disponibile.
