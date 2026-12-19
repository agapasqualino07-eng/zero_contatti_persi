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
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Numero con prefisso, solo cifre. Vuoto = i pulsanti portano alla sezione finale e compare un avviso di anteprima |
| `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_LEGAL_VAT`, `NEXT_PUBLIC_CONTACT_EMAIL` | Dati legali per footer e privacy |

## Vercel

Importa il repo: la Root Directory è la radice. Imposta le variabili sopra in Project Settings.

## Dove modificare l'offerta

Prezzi, scadenza di gennaio e durata dell'audit sono in `lib/site-config.ts`. Le domande frequenti sono in `lib/faq-data.ts`. Le garanzie sono in `components/guarantees.tsx` e vanno riviste da un legale prima della pubblicazione.
