# Monetiq · Six-minute panel walkthrough

**Presenter setup** · Use an authorised disposable demo environment. Keep [the fallback images](DEMO_CHECKLIST.md#backup-tabs) open locally. The figures below assume a clean December 2026 ledger. If using screenshots, tell the panel they show synthetic data. Never present a rehearsal as a live connection.

### 0:00–0:40 · Open the landing page

“Imagine getting paid on the first of the month. A week later, your bank shows a balance, you have a pile of receipts and an EMI due. Can you still afford this week’s grocery run? Answering that question means bringing together information scattered across several places.

I built Monetiq for people managing their own money in India, including students and early-career professionals. I’ll follow one purchase from a piece of paper to a budgeting decision.”

### 0:40–1:20 · Sign in and open Dashboard

*Sign in off the projector or switch to the prepared session. Point to each card.*

“This household has ₹1,50,000 in monthly income. The dashboard puts income, recorded spending and what’s left side by side. The fills show proportions and the amounts give us the exact figures to check. If spending exceeds income, we show the shortfall. When income is missing there’s no meaningful percentage to display.”

### 1:20–2:05 · Enter and find an expense

*Expenses → Add expense. Enter Demo Metro, ₹120, 11 December 2026 and Transport or the nearest available category. Save once. Search for Metro. Pick a different category in Filters, apply it, then reset and clear the search.*

“I can record a small payment in a few seconds. Search finds a merchant. Filters narrow the result further. Notice that choosing a category leaves the current list in place until I apply it. Reset brings the payment back. That matters when I’m trying to understand a specific part of my spending.”

### 2:05–3:05 · Scan and review

*Open Scan a receipt. Upload [the grocery receipt](assets/sample-receipt.png). Talk while it runs. If it takes longer than 15 seconds, switch to [the review screen](assets/receipt-review.png).*

“Here’s the grocery bill. Tesseract reads the image in a worker on this device. The browser fetches the recognition engine and English model from our site. The receipt photo stays here in this workflow. The parser looks for a merchant, date and total.

I’ll check Green Leaf Grocery, 12 December and ₹640 against the bill. Recognition can confuse a subtotal with a total, so I can correct any field. I choose Groceries and explicitly save the expense. Only now should it affect the ledger.”

### 3:05–3:55 · Explain a decision

*Open Analytics for December, then Budget planner and Debt. Use More on a narrow screen.*

“Together the two purchases come to ₹760, leaving ₹1,49,240 of the recorded income. That figure depends on what I entered. It isn’t a bank balance. Against an ₹8,000 grocery cap, ₹640 uses 8%, leaving ₹7,360. That answers the question we started with.

Debt keeps repayments visible alongside the plan. At zero interest, ₹1,20,000 over twelve months would be ₹10,000 per month. With interest, the calculator uses a reducing balance.”

### 3:55–4:40 · Compare a statement

*Bank statements → upload [the synthetic CSV](assets/sample-statement.csv) only in the authorised sandbox. Otherwise open the CSV and explain the tested result.*

“Here’s a separate example with seven rows. One salary credit gives ₹60,000. Six debits total ₹30,000. The difference is ₹30,000. The server parses a supported CSV and stores its analysis separately. Returning to Expenses, I should still see the same two purchases. This avoids counting a purchase twice just because it also appeared on a statement.”

### 4:40–5:20 · Ask one question

*Open AI chat. If configured and authorised, ask “Based on my recorded grocery spending, how much of my budget remains? Show your calculation.” Compare the reply to the budget. Otherwise show the unavailable state and continue.*

“The assistant receives selected financial summaries and recent conversation context through a server function. It excludes the statement analysis. Credentials stay on the server. A response can be incomplete or wrong, so I compare it to the numbers on screen. This is educational guidance. If the provider is unavailable, the app reports that and I can still use the budget.”

### 5:20–6:15 · Show the system and close

*Switch theme, narrow the browser and open More. Sign out from the account menu.*

“Next.js and TypeScript power the interface. Supabase handles identity and Postgres stores the records. Row-level policies control access, and privileged functions must check ownership before touching uploaded files. The app can launch in a standalone window on supported browsers. If connectivity drops, it offers a retry screen without keeping financial pages in the service worker.

The next steps are broader testing with Indian receipt formats, more statement layouts and a transparent method for explaining financial health. Today the practical advantage is simple. I can check a receipt, see its impact on a budget and compare a statement without mixing two different sources of truth.”
