<p align="center">
  <a href="https://almahdy369-jpg.github.io/Dawaa-Pharmacy-Automation/?lang=en"><img src="assets/img/cover.png" alt="Dawaa Pharmacy: text the medicine's name, and it's held for two hours" width="100%"></a>
</p>

<h1 align="center">Dawaa Pharmacy · medicine reservations on WhatsApp with n8n</h1>

<p align="center">
  <a href="https://almahdy369-jpg.github.io/Dawaa-Pharmacy-Automation/?lang=en"><b>Open the interactive demo</b></a> ·
  <a href="docs/SETUP.md">Setup guide</a> ·
  <a href="README.ar.md">العربية</a>
</p>

A customer sends a medicine's name or a prescription photo on WhatsApp. Gemini reads it, the pharmacy's Google Sheet checks the name, strength and stock, and a clear order is reserved for two hours. Anything doubtful goes to the pharmacist on Telegram, who approves or rejects it with one press.

![A misspelled name goes to the pharmacist, who approves it](assets/img/demo.gif)

The demo page runs the exported workflow files in [`workflows/`](workflows) node by node, in the browser. WhatsApp, Telegram, Gemini, Gmail and Google Sheets are simulated. You can type your own order, send a sample prescription, answer as the pharmacist, or skip two hours ahead. The page is in English and Arabic, with a dark mode.

## What it handles

| | Scenarios |
|---|---|
| **Reserved automatically** | A clear order · two medicines in one message · a prescription photo |
| **The pharmacist decides** | Misspelled name · controlled medicine · different strength · sold out, with alternatives · more than the stock · mixed order · unreadable photo · button pressed twice |
| **Not an order** | A greeting · a WhatsApp read receipt |
| **On a schedule, and when things break** | Expired reservations · 22:00 reorder list · Gemini down · expired WhatsApp token |

## Two workflows

### Dawaa 1 · Orders & Pharmacist

**Read.** Text and photos end up in the same Gemini request, then the catalog check.

![Reading a message or a photo and matching the catalog](assets/img/workflow-1-read.png)

**Reserve or ask.** A clear order takes the stock and is confirmed. A doubtful one goes to the pharmacist.

![Saving the rows, then reserving or asking the pharmacist](assets/img/workflow-1-reserve.png)

**Decide.** A button press checks the stock again, updates the sheet and answers the customer.

![The pharmacist's decision, with the approved path lit](assets/img/workflow-1-decide.png)

### Dawaa 2 · Errors & Schedules

![Error handling, expired reservations and the reorder list](assets/img/workflow-2.png)

Three flows: errors are classified, logged and sent to Telegram, and critical ones also go by email. Every 15 minutes, reservations older than two hours expire and their stock goes back. At 22:00 the reorder list goes out.

## Design decisions

- **The AI only reads.** It returns names, strengths and quantities. Prices, stock and controlled medicines come from the sheet, and a name it can't read stays empty.
- **Strength counts.** `1000` and `1 g` are the same dose. `1000` and `500 mg` are not, so that order goes to the pharmacist.
- **One order, one decision.** If one medicine needs review, the whole order waits. Stock is taken only when all of it is approved.
- **The stock is checked again on approval.** If there isn't enough, or the order was already decided, the pharmacist sees why and nothing changes.
- **Stock goes back before the customer is told.** A failed message can't lose a box.

## Run it

You need n8n on a public https address, a Meta app with WhatsApp, a Telegram bot, a Gemini API key and a Google account.

1. Upload [`Dawaa-Pharmacy-Data.xlsx`](google-sheet/Dawaa-Pharmacy-Data.xlsx) to Google Drive and save it as a Google Sheet.
2. Import both files from [`workflows/`](workflows), replace the `PUT_…` placeholders and pick your credentials.
3. In Dawaa 1, set **Settings → Error workflow** to Dawaa 2.
4. Activate Dawaa 2, then Dawaa 1.

Details are in [docs/SETUP.md](docs/SETUP.md).

## Tests

24 tests cover every scenario on the page, with no packages to install (Node 20 or newer):

```
node --test tests/scenarios.test.mjs
```

After changing a workflow, run `node tools/build-data.mjs` so the demo uses the new version. The tests cover the workflow logic, not the live WhatsApp, Telegram, Google or Gemini connections.

## Known limits

- When a customer collects an order, staff must change its `status` to `collected` in the sheet. Otherwise it expires and the stock is added back.
- Orders waiting for the pharmacist don't expire on their own.
- Google Sheets has no locking, so two orders in the same second could both see the last box. A busy pharmacy needs a database.

## What's in the repo

```
index.html          demo page (English and Arabic)
workflows/          the two n8n files, without keys or personal data
google-sheet/       sheet template with a sample catalog
docs/               setup guide
assets/             page styles, scripts and images
tests/  tools/      scenario tests and the demo data builder
```

A training project. The pharmacy, customers and prices are for demonstration, and nothing here is medical advice.
