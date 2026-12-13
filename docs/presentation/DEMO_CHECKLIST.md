# Demo checklist · 13 December 2026

**Go/no-go** · Use the live write path only with an approved disposable account on a verified non-production backend. A localhost frontend can still point at production. If the backend or identity is uncertain, use the public landing page, synthetic screenshots and local sample files. Do not display real accounts, tokens, provider settings or browser developer tools.

## Before the panel

- [ ] Connect charger and projector, check network and hotspot, disable notifications and autofill popups, close personal tabs and set a comfortable zoom.
- [ ] Check [production](https://monetiq-app.netlify.app/) for availability. The changes on feature/pwa are local until published. Use [localhost](http://localhost:3196/) for the candidate on this Mac.
- [ ] If the local server has stopped, run the commands below from the project root. The existing build already contains its configured public endpoint. Rebuild for a different authorised sandbox. Never paste keys into slides or chat.
- [ ] Verify a dedicated ordinary test account, terms acceptance, account isolation and the correct month. Sign in privately. Do not create or modify production records for the demo.
- [ ] Verify the sandbox functions match the candidate before uploading. If they do not, skip uploads and describe the local parser test.
- [ ] Allow camera only for the intended origin. Test capture, retake and cancel. Prefer the PNG for predictable timing. Load it once on this device, confirm all three fields, then cancel before saving.
- [ ] Check AI availability and remaining weekly allowance. Reserve one generation for the panel. Skip the call if consent, provider access or quota is missing.
- [ ] On a compatible phone using the approved HTTPS build, choose Install or Add to Home Screen. Open standalone, check public and signed-in launch, camera permission and rotation. A phone cannot reach this Mac through its own localhost.
- [ ] Verify both themes and the More menu. Keep one desktop and one narrow window ready. Rehearse the [script](DEMO_SCRIPT.md) with a six-minute timer.

```sh
cd /Users/srikar/Desktop/Monetiq
npm start -- --hostname 127.0.0.1 -p 3196
```

If no build exists, first run `npm ci` and `npm run build` with network access. Do not rebuild underneath a running server.

## Synthetic scenarios

| Demonstration | Inputs | Expected check |
| --- | --- | --- |
| December income | ₹1,50,000 monthly from 1 December 2026, no other sources | Starting income ₹1,50,000 |
| Budget | Groceries ₹8,000 per month | With only the grocery receipt, ₹7,360 left |
| Travel | Demo Metro, Transport, 11 Dec, ₹120 | Search Metro, exclude category, reset |
| [Receipt](assets/sample-receipt.png) | Green Leaf Grocery, 12 Dec, Groceries, ₹640 | ₹280 + ₹160 + ₹62 + ₹138 = ₹640 |
| Ledger | Only the two purchases above | ₹760 spent, ₹1,49,240 left |
| Loan illustration | ₹1,20,000 at 0% for 12 months | ₹10,000 per month, no payment posted |
| [CSV](assets/sample-statement.csv) | 1–10 Dec, salary, rent, transport, utilities, food, EMI and groceries | 7 rows, ₹60,000 in, ₹30,000 out, ledger unchanged |

Use the closest configured categories if labels differ. Match the budget and receipt category. If repeating, avoid saving the same expense twice. Outside December 2026 use a historical view where available. The dashboard follows the current month.

**Possible AI questions** · Choose one. Never paste an account number or the statement.

- How much of my grocery cap remains this month? Show the calculation.
- Which recorded category cost the most, and what dates are covered?
- What information would you need before estimating my monthly savings?

## Backup tabs

1. [Public landing page](assets/landing.png)
2. [Dashboard](assets/dashboard.png)
3. [Original receipt](assets/sample-receipt.png) and [editable review](assets/receipt-review.png)
4. [Dark analytics](assets/analytics-dark.png) and [statement CSV](assets/sample-statement.csv)
5. [Architecture](ARCHITECTURE.md) and [panel answers](PANEL_QA.md)

The private-screen images come from local UI fixtures with ₹1,50,000 in monthly income. Label them as synthetic and read the values actually shown. The CSV is a separate exercise. If the network fails, open these files directly. If camera access fails, upload the image. If OCR fails, enter the expense manually. If AI fails, show budget arithmetic. After the demo, sign out, close copies and revoke camera access on shared equipment.
