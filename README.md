# Zero contatti persi

Landing page per concessionarie e rivenditori auto (Catania e Sicilia orientale). Next.js 16, Tailwind 4, nessun backend.

## Avvio

```bash
npm install
cp .env.example .env.local   # imposta il numero WhatsApp
npm run dev
```

## Variabili d'ambiente

| Variabile | Cosa fa |
| --- | --- |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Numero con prefisso internazionale, solo cifre (es. `39333XXXXXXX`). Vuoto = i pulsanti portano alla sezione finale, compare un avviso di anteprima e il sito non si fa indicizzare (`noindex` e `robots.txt` chiuso) |
| `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_LEGAL_VAT`, `NEXT_PUBLIC_CONTACT_EMAIL` | Dati legali per footer e privacy |
| `NEXT_PUBLIC_SITE_URL` | Indirizzo pubblico del sito. Serve con un dominio proprio o fuori da Vercel; su Vercel viene ricavato da solo |

Le variabili `NEXT_PUBLIC_*` vengono lette al momento della build: dopo averle cambiate serve un nuovo deploy.

## Vercel

Importa il repo: la Root Directory è la radice. Imposta le variabili sopra in Project Settings.

## Dove modificare l'offerta

Prezzi, durata dell'audit e scadenza della promo sono in `lib/site-config.ts`. La scadenza è la costante `PROMO_ENDS_AT`: da lì derivano tutte le date mostrate nella pagina. Le domande frequenti sono in `lib/faq-data.ts`. Le garanzie sono in `components/guarantees.tsx` e vanno riviste da un legale prima della pubblicazione.

## Cosa succede alla scadenza della promo

La home si rigenera ogni ora. Passata `PROMO_ENDS_AT` spariscono da soli la barra in alto, il setup a 0 €, il primo mese gratis e la garanzia collegata, e il setup torna a prezzo pieno. Per prorogare la promo basta spostare la data.

## Sicurezza

Gli header (CSP, HSTS, anti-framing) sono in `next.config.ts`. La CSP ammette solo risorse del sito stesso: se si aggiunge uno strumento esterno (analytics, font, widget) va autorizzato lì, altrimenti il browser lo blocca.
