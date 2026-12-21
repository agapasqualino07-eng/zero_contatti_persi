# Zero contatti persi: passaggio di consegne

Documento per l'agente che prosegue il lavoro. Leggilo tutto prima di toccare qualsiasi cosa. Tutto ciò che qui è dato come verificato viene da fonti ufficiali lette il 20 dicembre 2026; quello che non è verificato è indicato in modo esplicito.

## 1. Cos'è il progetto

**Zero contatti persi** è un servizio gestito per concessionarie e rivenditori auto di Catania e della Sicilia orientale. Quando una chiamata non trova risposta o arriva un messaggio WhatsApp, il servizio risponde entro 2 minuti, 7 giorni su 7, qualifica il cliente, fissa la visita nell'agenda del venditore e passa il contatto al venditore.

Persone:
- **Agatino** (24 anni, Catania): fondatore commerciale, circa 1 ora al giorno. Cerca i clienti, vende, tiene la relazione.
- **Il socio**: ingegnere informatico, fondatore tecnico.
- L'utente che ti dà istruzioni è Agatino. Rispondigli in italiano, in modo semplice, senza gergo tecnico non spiegato.

Offerta (dati commerciali, non cambiarli senza chiederlo):
- 500 €/mese + 1.000 € di setup. Prepagato annuale: 5.000 € invece di 6.000 €.
- Audit gratuito di 14 giorni dei contatti persi, prima dell'acquisto.
- Promozione: chi chiede l'audit entro il **31 gennaio 2027** non paga il setup e ha il primo mese gratis (il diritto si conserva anche se firma dopo).
- Cinque garanzie (copertura, attivazione in 7 giorni, risultato scritto sui dati dell'audit, audit gratuito, esclusiva di zona). Soglia di copertura 5% = valore **proposto**, da discutere.
- Cinque bonus, ognuno contro un'obiezione, tra cui l'Excel del parco auto in regalo.

## 2. Stato attuale

### Repository
- `agapasqualino07-eng/zero_contatti_persi` è il progetto attivo (Next.js alla radice).
- `agapasqualino07-eng/Sito-WEB-MT-Agency` è un altro sito (agenzia dell'utente). Contiene una copia vecchia in `zero-contatti-persi/`, da rimuovere solo con il permesso di Agatino. Non toccare altro lì.
- Branch di sviluppo: `claude/dreamy-curie-s94qx2` (landing) e poi `claude/lucid-davinci-yvybu1` (che contiene anche la landing, più il motore dell'assistente, l'audit e il report). Il 21/12/2026, su richiesta di Agatino, tutto il lavoro è stato portato su `main`, insieme alle correzioni del suo upload `zero_contatti_persi-fix` (ramo `agapasqualino07-eng-patch-1`): la promo scade da sola il 31/01/2027 (`PROMO_ENDS_AT` in `lib/site-config.ts`, pagina rigenerata ogni ora), il sito non si fa indicizzare finché manca il numero WhatsApp, header di sicurezza solo in produzione, limiti nel calcolatore. La cartella `zero_contatti_persi-fix` non è stata copiata nel repository. Vercel in produzione costruisce da `main`: per aggiornare l'anteprima serve il permesso di Agatino a fare push su `main`.

### Landing (fatta)
Stack: Next.js 16.2.x (App Router, Turbopack), React 19, Tailwind CSS 4, TypeScript. Font: Calistoga (titoli), Inter, JetBrains Mono. Sito statico, nessun backend.
- Struttura pagina: barra promo, header, hero, value strip, problema, calcolatore, come funziona, cosa ottieni + bonus, prezzo, garanzie, dubbi (prima/durante/dopo), per chi è, confronto, FAQ, CTA finale, footer, CTA fissa su mobile, JSON-LD (Service e FAQPage), OG image, sitemap, robots, pagina privacy (bozza).
- Il pulsante principale apre un link WhatsApp con messaggio precompilato via `NEXT_PUBLIC_WHATSAPP_NUMBER`. Se la variabile è vuota i pulsanti puntano a `#contatto` e compare un avviso "Anteprima".
- Le costanti dell'offerta sono in `lib/site-config.ts` (`offer`). I testi non devono duplicare quei numeri: usare le costanti.
- Calcolatore in `lib/calc.ts` (contatti × % senza risposta × 15% appuntamenti × 75% presentazione × 40% acquisto). Sono ipotesi dichiarate, modificabili dall'utente nella pagina.
- Hero compatta: a 1350×620 il pulsante principale sta sopra la piega. Verificato con Playwright a 1350×620, 1536×730, 1920×950 e 390×780, senza errori in console e senza scroll orizzontale.

### Excel regalo (fatto)
`risorse/parco-auto-zero-contatti-persi.xlsx`, generato da `tools/make_xlsx.py` (openpyxl) e ricalcolato con lo script `recalc.py` della skill xlsx. Fogli: Istruzioni, Parco auto, Riepilogo, Venditori, Elenchi (nascosto). 14 colonne, menu a tendina, controlli, formattazione condizionale, righe di esempio `ESEMPIO-1` escluse dai conteggi. Zero errori di formula. Se modifichi il generatore, rigenera e ricalcola sempre.

### Copy (decisioni prese)
- Si parla **al tu** al concessionario ("tu"), mai "lei".
- La voce non è quella di Agatino e non è in prima persona singolare: il protagonista è il cliente. Frasi del tipo "ricevi", "paghi solo dopo", "il rischio non è tuo". Il servizio è il soggetto ("l'assistente risponde"). Un "noi" leggero è ammesso. Le domande dei clienti (FAQ, dubbi) restano in prima persona dal punto di vista del cliente.
- Il bot, che parla ai clienti finali del concessionario, dà del **lei**. È voluto.
- Nessun trattino lungo nei testi brevi, nessuna costruzione "non X ma Y", nessun timer finto (la scadenza del 31 gennaio 2027 è reale).
- "Entro 2 minuti" compare in modo descrittivo, non come garanzia (la garanzia dei 2 minuti è stata tolta di proposito).

## 3. Come funziona il servizio (flusso previsto, da costruire)

1. Il cliente chiama il concessionario. Dopo qualche squillo senza risposta la chiamata viene deviata (deviazione su mancata risposta, impostata una volta dal concessionario con un codice dell'operatore) a un numero virtuale.
2. Un messaggio vocale dice: "Premi 1 e ti scriviamo subito su WhatsApp". Chi preme 1 dà il consenso.
3. Il server riceve l'evento, riconosce il numero e manda un WhatsApp con un **template** approvato da Meta. Il bot si presenta come assistente AI e scrive STOP e PERSONA.
4. Il bot fa due domande, una alla volta (permuta e finanziamento), usando **solo** il listino del concessionario (l'Excel). Se un dato manca lo dice e passa il cliente al venditore.
5. Propone due orari e crea la visita nell'agenda Google del venditore. Il giorno prima parte un promemoria.
6. Al venditore arriva il riepilogo (nome, telefono, auto, permuta, finanziamento, orario). Quando il venditore prende la chat, il bot tace.
7. Massimo 3 follow-up, solo a chi ha chiesto informazioni.
8. Report mensile: contatti, tempi di risposta, appuntamenti, auto vendute dichiarate. Call di 20 minuti.
Chi non preme 1: non parte nessun messaggio, il venditore riceve solo l'avviso "chiamata persa da +39…".

### Architettura proposta (non ancora implementata)
| Pezzo | Scelta proposta |
|---|---|
| Telefonia + "premi 1" | Twilio o Telnyx, numero virtuale italiano |
| Server | TypeScript (Next.js route handlers o servizio separato), area UE |
| WhatsApp | WhatsApp Business Platform ufficiale (Meta), diretta o tramite partner |
| Bot | Modello Claude con istruzioni rigide e il listino come unica fonte |
| Agenda | Google Calendar API (OAuth del venditore) |
| Dati | Database in UE; log conversazioni, consensi, STOP, PERSONA |
| Report | Mail o PDF mensile generato dal database |

I fornitori non sono ancora scelti e nessun account è aperto.

### Motore dell'assistente, audit e report (fatti, con fornitori simulati)
Cartella `assistente/` (Node 22, TypeScript eseguito senza compilazione; dettagli in `assistente/README.md`, uso pratico in `docs/AUDIT-E-REPORT.md`).
- **Conversazione** (`src/assistente.ts`): presentazione AI con STOP e PERSONA, ricerca dell'auto nel listino Excel, permuta, finanziamento, nome, due orari liberi dall'agenda del venditore, prenotazione, riepilogo al venditore, promemoria il giorno prima, al massimo 3 follow-up (template fuori dalle 24 ore), passaggio al venditore dopo due risposte non capite, silenzio dopo STOP, PERSONA o presa in carico. Il testo libero si capisce con regole semplici (marca/modello, sì/no, numeri): il modello linguistico non è ancora collegato.
- **Fornitori**: interfacce in `src/porte.ts` (WhatsApp, agenda, avvisi) con versioni finte. Per andare in produzione si scrive un adattatore per ognuna.
- **Audit di 14 giorni** (`src/audit.ts`, `npm run audit`): dal registro chiamate del concessionario (CSV) e/o dalle chiamate deviate in modalità audit; report HTML/PDF con conteggi, tempi di richiamata, fuori orario, grafici e stima con ipotesi dichiarate.
- **Report mensile** (`src/report.ts`, `npm run report`): dagli eventi registrati (JSONL), HTML/PDF con confronto prima/dopo l'audit. Le auto vendute le dichiara il concessionario.
- **Prove**: `npm test` (82 test, compresi i casi limite emersi da cinque giri di revisione), `npm run simula` (chat da terminale), `npm run demo:listino && npm run demo:dati` per dati inventati.
- **Manca**: server con webhook, database in UE (oggi lo stato delle conversazioni è in memoria), adattatori reali, modello linguistico, approvazione dei 3 template Meta (testi in `src/messaggi.ts`).

## 4. Regole verificate (fonti ufficiali, lette il 20/12/2026)

**Numeri italiani (Twilio, Telnyx)**
- Numero **locale** (prefisso come 095): per una società servono nome, indirizzo, partita IVA, documento d'impresa con indirizzo e documento del rappresentante legale. L'indirizzo deve essere nella zona del prefisso, niente casella postale (Twilio). Telnyx: prova dell'indirizzo con meno di 3 mesi, PDF, e chi compra deve essere fisicamente in Italia; l'ordine va fatto nella stessa città dell'indirizzo approvato.
- Numero **mobile** (3…): per le società l'indirizzo può essere ovunque (Twilio).
- Viene identificato solo l'intestatario dell'account, non i singoli concessionari. Telnyx permette di riusare lo stesso "Requirement Group" per più ordini.
- Twilio vieta di "subassegnare, trasferire, affittare, noleggiare o vendere" numeri italiani agli End Users. La definizione di End Users sta in un altro documento non trovato: **non è chiaro** se un numero dedicato a ogni concessionario violi il divieto. Da chiedere a Twilio o evitare scegliendo un'impostazione diversa.
- Dal 19 novembre 2025 l'AGCOM blocca le chiamate dall'estero che mostrano numeri italiani come caller ID.

**WhatsApp (Meta)**
- Il consenso (opt-in) è obbligatorio, può essere generico, e il metodo telefonico con menu vocale (IVR) è ammesso. Va detto con chiarezza che la persona accetta di ricevere messaggi e da quale azienda.
- Il primo messaggio verso l'utente va fatto con un template approvato. Un template **utility** deve essere non promozionale e legato a una richiesta o azione dell'utente. Contenuti misti utility + promozione diventano marketing. Meta riclassifica i template già approvati se non corrispondono alla categoria.
- Clausola 4.7 delle Meta Terms for WhatsApp Business Platform (ultima modifica 23/09/2026): vieta l'uso a chi fornisce tecnologie di IA (modelli linguistici, assistenti generalisti) quando l'IA è la funzione **principale** offerta. Il nostro caso (IA come strumento di un servizio per concessionari) rientra nell'ambito accessorio, ma la decisione spetta a Meta. Vieta inoltre di usare i dati WhatsApp per addestrare o migliorare modelli di IA, tranne un fine-tuning per uso esclusivo proprio.

**AI Act, art. 50**
- Il paragrafo 1 obbliga i fornitori di sistemi che interagiscono con persone a far capire che si tratta di IA, salvo il caso in cui sia evidente. Si applica dal **2 agosto 2026**. La proroga fino al 2 dicembre 2026 riguarda solo la marcatura dei contenuti generati, non i chatbot. Sanzioni fino a 15 milioni di euro o 3% del fatturato mondiale (Commissione, pagina aggiornata il 24 luglio 2026).

**Non trovato nelle fonti lette** (non dare per scontato)
- Tempo di approvazione dei template Meta.
- Se dopo il tasto 1 si possa scrivere in forma libera senza template. Parti dal caso più rigido: primo messaggio = template.
- Le norme GDPR sul consenso telefonico e sull'informativa, e le regole italiane sulle comunicazioni commerciali. Non sono state verificate.

Fonti:
- https://www.twilio.com/en-us/guidelines/it/regulatory
- https://www.twilio.com/en-us/legal/numbering-requirements
- https://support.telnyx.com/en/articles/1311462-italy-did-requirements
- https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in
- https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization
- https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform
- https://artificialintelligenceact.eu/it/article/50/
- https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act

## 5. Regole non negoziabili del prodotto

**Devi sempre:**
- Presentare il bot come assistente AI nel primo messaggio, con STOP e PERSONA in ogni conversazione.
- Usare prezzi e disponibilità **solo** dal listino del concessionario. Se manca un dato: dirlo e passare al venditore.
- Scrivere per primo solo a chi ha chiamato o scritto e ha dato il consenso. Massimo 3 follow-up.
- Tacere quando il venditore prende la chat.
- Tenere i dati in UE e tracciare consensi, STOP e PERSONA.
- Citare le statistiche con fonte (MotorK, DealerLink 2021, AitomotiveLab) e dire quando sono stime.

**Non devi mai:**
- Inventare dati, prezzi, API, statistiche o funzioni del servizio.
- Fare scraping o automazioni sui portali (es. Subito): i loro termini lo vietano.
- Usare strumenti non ufficiali per WhatsApp.
- Usare le conversazioni per addestrare modelli.
- Mettere segreti, token, numeri personali o dati reali nel repository: solo variabili d'ambiente.
- Promettere garanzie non scritte nel contratto, né dare consulenza legale: contratto, garanzie e privacy vanno rivisti da un legale.
- Fare push su `main`, aprire pull request, eliminare cartelle o cambiare prezzi/offerta senza richiesta esplicita di Agatino.
- Inserire nel codice o nei commit l'identificativo del modello usato.

## 6. Flusso di lavoro

1. Prima di scrivere codice, leggi `node_modules/next/dist/docs/` per la versione di Next installata: ha differenze rispetto a quelle note (vedi README e AGENTS.md se presenti).
2. Lavora solo su `claude/dreamy-curie-s94qx2`. Commit piccoli, in italiano, con le righe di attribuzione richieste dal sistema.
3. Prima di ogni push: `npx eslint .` e `npm run build` devono passare. Per le modifiche alla pagina, controlla con Playwright (viewport 1350×620 e mobile 390×780): nessun errore in console, nessun scroll orizzontale, pulsante principale sopra la piega.
4. Dopo modifiche all'Excel: rigenera con `python3 tools/make_xlsx.py` e ricalcola con `recalc.py` della skill xlsx. Zero errori di formula.
5. Dopo modifiche ai testi: controlla che restino al tu, senza voce di Agatino, con i numeri presi da `lib/site-config.ts`.
6. Chiedi ad Agatino prima di: push su `main`, PR, cancellazioni, scelta dei fornitori, apertura di account, spese.
7. Rispondi ad Agatino in italiano semplice. Se non sai una cosa, dillo. Non scrivere "da verificare" quando puoi verificare: leggi la fonte ufficiale (vedi nota sulla rete qui sotto) e riporta cosa dice e cosa non hai trovato.

**Nota sulla rete.** Le sessioni cloud bloccano i siti non autorizzati. Per leggere documentazione serve un ambiente con l'elenco degli host permessi. L'ambiente "Zero contatti persi (documentazione ufficiale)" consente: `www.twilio.com`, `support.telnyx.com`, `developers.telnyx.com`, `developers.facebook.com`, `www.whatsapp.com`, `www.facebook.com`, `business.whatsapp.com`, `static.xx.fbcdn.net`, `artificialintelligenceact.eu`, `digital-strategy.ec.europa.eu`. Per pagine che compaiono solo con JavaScript scarica la pagina con un browser senza finestra (Playwright), non solo con `curl`.

## 7. Prossimi passi, in ordine

**A. Da chiedere ad Agatino (bloccanti)**
1. Numero WhatsApp, con prefisso (es. 39333…): impostalo in `NEXT_PUBLIC_WHATSAPP_NUMBER` su Vercel, mai nel repository.
2. Permesso di fare push su `main` (aggiorna Vercel).
3. Permesso di rimuovere la cartella vecchia `zero-contatti-persi/` nel repo MT Agency.
4. Chi sarà l'intestatario degli account (società o persona, sede a Catania) per Meta, telefonia e Google.
5. Se ha già un concessionario pilota in mente.

**B. Decisioni commerciali ancora aperte**
- Soglia di copertura (ora 5%).
- Come definire i quartieri (mappa o elenco) per l'esclusiva.
- Cosa succede se il cliente già servito dice sì a un concorrente della zona.
- Durata dell'esclusiva se il cliente smette di pagare.
- Excel regalato alla richiesta dell'audit (scelta attuale) o all'attivazione.
- Contratto, garanzie e privacy da far rivedere a un legale prima della pubblicazione.
- Prova sociale: oggi non ce n'è, non inventarla.

**C. Costruzione dell'MVP** (solo dopo che A.4 e la scelta dei fornitori sono chiari)
1. Scegliere fornitori (telefonia, WhatsApp diretta o tramite partner) chiarendo prima il punto sul divieto di subassegnare numeri.
2. Server che riceve la chiamata, gestisce il "premi 1" e manda il template.
3. Bot con istruzioni rigide sul listino, STOP/PERSONA, passaggio al venditore, test sui casi limite (prezzo mancante, permuta, finanziamento, richieste fuori tema, insulti, lingue diverse).
4. Lettura dell'Excel del parco auto e dei venditori.
5. Integrazione Google Calendar, avviso al venditore, promemoria.
6. Database in UE, log, consensi, report mensile.
7. Prova completa su numeri di Agatino e del socio, poi audit di 14 giorni sul pilota (solo conteggio, senza rispondere), poi report in sede.
8. Dopo il sì del pilota: attivazione in 7 giorni da quando il concessionario consegna listino e accessi. Per il primo cliente non promettere i 7 giorni finché sistema e account non sono pronti.

Tempi stimati (non verificati con i fornitori): 3-5 settimane per costruire il sistema, di cui il collo di bottiglia probabile è la verifica dell'azienda su Meta e l'apertura dei numeri.

## 8. Come eseguire il progetto

Assistente: `cd assistente && npm install && npm test` (vedi `assistente/README.md`).

Landing:

```bash
npm install
npm run dev            # sviluppo
npm run build && npx next start -p 3111   # prova di produzione
npx eslint .
```

Variabili d'ambiente (vedi `.env.example`): `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_LEGAL_VAT`, `NEXT_PUBLIC_CONTACT_EMAIL`. Lasciale vuote finché non ci sono i dati reali.
