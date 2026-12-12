# Setup guide

## 1. What you need

- n8n on a public https address (Docker with ngrok is enough for testing)
- A Meta developer app with WhatsApp added. The free test number only talks to numbers on its allowed list.
- A Telegram bot from @BotFather, and the pharmacist's chat ID
- A Gemini API key
- A Google account for Sheets and Gmail

## 2. The sheet

Upload `google-sheet/Dawaa-Pharmacy-Data.xlsx` to Google Drive, open it and choose **File → Save as Google Sheets**. Keep the tab names and column headers as they are.

| Tab | What it holds |
|---|---|
| Catalog | One row per medicine: `sku`, `name`, `active_ingredient`, `strength`, `form`, `price_egp`, `stock`, `reorder_level`, `controlled` (`yes` or `no`) |
| Reservations | One row per reserved medicine. Rows in one order share a `res_id`. |
| Errors | One row per failure |

`status` in Reservations is `pending_pharmacist`, `reserved`, `rejected` or `expired`. When the customer collects the order, change it to `collected` by hand. Otherwise it expires and the stock is added back.

## 3. Import and connect

Import `dawaa-errors-and-schedules.json` first, then `dawaa-main.json`. Replace these placeholders:

| Placeholder | Where | Value |
|---|---|---|
| `PUT_SHEET_ID` | every Google Sheets node | the long ID in your sheet's link |
| `PUT_PHONE_NUMBER_ID` | every WhatsApp send node | the **Phone number ID** from Meta, not the phone number |
| `PUT_PHARMACIST_CHAT_ID` | Ask Pharmacist, Alert: AI Failed, Alert Team, Post Reorder List | the Telegram chat ID |
| `PUT_ALERT_EMAIL` | Email Critical Error, Email Purchasing | who gets the emails |

The quickest way is to replace them in a text editor before importing. Then pick a credential in each node:

| Credential | Nodes |
|---|---|
| WhatsApp OAuth | WhatsApp Trigger |
| WhatsApp API | Download media, Fetch Photo and every WhatsApp send node |
| Telegram | Telegram Trigger and every Telegram node |
| Google Sheets OAuth2 | every sheet node |
| Google Gemini (PaLM) | AI Read Request |
| Gmail OAuth2 | the two email nodes |

In Dawaa 1, open **Settings → Error workflow** and choose Dawaa 2.

## 4. Go live

1. Activate Dawaa 2, then Dawaa 1.
2. Send `Panadol 500` from an allowed number. A confirmation should arrive, and the stock should drop by one.
3. Send `Pandol`. A card should arrive on Telegram. Approve it.

## Good to know

- **One trigger per app and per bot.** Meta sends a WhatsApp app's messages to one webhook, and Telegram does the same for a bot. If another active workflow uses the same app or bot, one of them stops receiving messages.
- **The reservation time** is `RESERVATION_HOURS` in `One Row Per Medicine`. If you change it, also change the two hours in `Apply Decision` and in the message texts.
- **Spelling tolerance** is `MIN_SIMILARITY` in `Match Catalog`. A close match always goes to the pharmacist, whatever the value.
- **The 24-hour window.** WhatsApp only allows free-form messages within 24 hours of the customer's last message. A late decision by the pharmacist can be refused, and the error workflow will report it.

## After changing a workflow

Export it from n8n, remove the IDs and credentials, replace the file in `workflows/`, then run:

```
node tools/build-data.mjs
node --test tests/scenarios.test.mjs
```

One of the tests fails if an email address, a key or a long ID is left in the files.
