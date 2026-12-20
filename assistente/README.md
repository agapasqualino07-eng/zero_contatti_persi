# Assistente (MVP, fornitori simulati)

Il motore di Zero contatti persi: decide cosa rispondere al cliente, legge il listino dall'Excel del concessionario, propone gli orari della visita, avvisa il venditore, fa i follow-up e il report. Telefonia, WhatsApp e agenda per ora sono **finti**: il motore parla con tre interfacce (`src/porte.ts`) e, quando avremo scelto i fornitori, si scrive un adattatore per ognuna senza toccare la logica.

Serve Node 22.18 o più recente (esegue TypeScript direttamente, senza compilazione).

```bash
cd assistente
npm install
npm run demo:listino     # crea demo/listino-demo.xlsx con auto inventate (serve python3 + openpyxl)
npm run simula           # prova la conversazione dal terminale, come se fossi il cliente
npm run simula -- percorso/del/listino.xlsx
npm run demo:dati        # registro chiamate e un mese di eventi inventati, per provare audit e report
npm run audit -- --aiuto # audit di 14 giorni (vedi docs/AUDIT-E-REPORT.md)
npm run report -- --aiuto # report mensile per il concessionario
npm test                 # test automatici
npm run typecheck
```

Nel simulatore: `/chiama` (chiamata persa, il cliente preme 1), `/chiama-no`, `/venditore` (il venditore prende la chat), `/avanti 3h` o `/avanti 1g` (fa passare il tempo: follow-up e promemoria), `/report`, `/esci`.

## File

| File | Cosa fa |
|---|---|
| `src/assistente.ts` | La conversazione: fasi, STOP, PERSONA, passaggio al venditore, follow-up, promemoria |
| `src/messaggi.ts` | Tutti i testi del bot (dà del lei) e i 3 template da far approvare a Meta |
| `src/listino.ts` | Lettura dell'Excel del parco auto e ricerca delle auto. Le note interne non vengono lette |
| `src/tempo.ts` | Fuso di Roma, lettura di "Giorni e orari" dei venditori, scelta di due orari liberi |
| `src/porte.ts` | Interfacce verso WhatsApp, agenda e avvisi, più le versioni finte |
| `src/report.ts` | Report mensile dal registro degli eventi, in testo e in HTML stampabile |
| `src/audit.ts` | Audit di 14 giorni: lettura del registro chiamate (CSV), calcoli, documento |
| `src/documento.ts` | Impaginazione comune dei documenti (riquadri, tabelle, grafici a barre) |
| `src/archivio.ts`, `src/config.ts` | Eventi su file (JSONL) e configurazione della concessionaria (JSON) |
| `strumenti/` | Comandi `npm run audit` e `npm run report` (HTML e, con `--pdf`, PDF) |
| `modelli/registro-chiamate.csv` | Modello del registro chiamate da chiedere al concessionario per l'audit |
| `demo/` | Listino di prova e simulatore da terminale |
| `test/` | Test automatici, compresi i casi limite |

## Regole già applicate nel codice

- Primo messaggio: assistente AI, con PERSONA e STOP. Chi scrive per primo riceve la stessa presentazione.
- Si scrive per primi solo a chi ha premuto 1. Chi non preme: solo avviso "chiamata persa" al venditore.
- Prezzi, disponibilità e finanziabilità solo dal listino. Prezzo vuoto: il bot non dà numeri e rimanda al venditore. Auto vendute o prenotate non vengono proposte.
- Due risposte non capite (auto sconosciuta, altra lingua, insulti, fuori tema): passa al venditore.
- STOP, PERSONA e presa in carico del venditore: il bot tace. I messaggi successivi vanno al venditore.
- Al massimo 3 follow-up (dopo 3 h, 24 h, 48 h di silenzio), solo tra le 9 e le 20. Fuori dalla finestra di 24 ore usa il template.
- Promemoria il giorno prima alle 18 (template), se la visita è stata fissata prima di quell'ora.
- Registro di consensi, STOP, PERSONA, passaggi, visite e follow-up, da cui esce il report.

## Cosa manca (richiede scelte o account)

- Adattatori reali: numero virtuale con "premi 1", WhatsApp Business Platform, Google Calendar, avvisi ai venditori.
- Server con i webhook e un database in UE. Oggi lo stato delle conversazioni sta in memoria: gli eventi si possono salvare su file (JSONL) per i report, ma le conversazioni in corso si perdono se il programma si chiude.
- Comprensione del linguaggio con un modello Claude: oggi il bot capisce con regole semplici (marca e modello, sì/no, numeri). Il modello va usato solo per estrarre questi dati dal testo libero: prezzi e risposte restano quelli del listino e di `messaggi.ts`.
