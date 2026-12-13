# Panel questions and answers

## Product and choices

**1. Why build Monetiq?**

A purchase can appear on paper, in a bank export and in a personal budget. Monetiq helps a person record it once, check its budget impact and inspect a statement separately.

**2. Who benefits first?**

Students, salaried users and households managing their own spending in India. The presentation uses a monthly salary and grocery allowance to make the trade-offs tangible.

**3. What alternatives already exist?**

Spreadsheets offer flexibility, bank apps show account activity and dedicated expense trackers organise purchases. Our design combines reviewable receipt entry, category planning and independent statement analysis. We have no comparative market study.

**4. What is specific to India?**

Rupee amounts use lakh and crore grouping. The app handles Indian-style dates in the sample files, supports EMI calculations and uses India time for weekly AI limits.

**5. What would establish that the product helps people?**

With consent, measure time to record an expense, corrections needed per receipt and whether users can identify remaining budget accurately. We have no user-study results to report.

**6. Does it move money or automatically connect to banks?**

The demonstrated workflow records expenses and analyses user-provided exports. It does not initiate payments or depend on a live bank feed.

## Engineering and data

**7. Why Next.js and TypeScript?**

The App Router groups public, authenticated and admin views. Middleware handles session-aware navigation. TypeScript catches inconsistent field shapes, while runtime checks handle unexpected inputs.

**8. Why Supabase?**

Auth, Postgres, object storage and server functions share the same identity model. That reduces the amount of infrastructure this project needs to operate.

**9. How is the database organised?**

Expenses belong to users and reference categories. Income, budgets and debts have separate records. Each statement upload links to its own transactions and results. Messages belong to conversations.

**10. Why use TanStack Query?**

It coordinates server data, loading states and refreshes after mutations. The app clears cached data on account transitions. Mutations do not automatically retry.

**11. How do filters work?**

The panel holds a working selection through page state. Apply changes the active query. Dismissing leaves the applied selection intact. Reset clears filters. Merchant search has its own field.

**12. How are the dashboard values calculated?**

The monthly balance is eligible income minus recorded expenses. With ₹1,50,000 income and ₹760 expenses, ₹1,49,240 remains. With zero income there is no valid percentage, and negative balances stay visible.

**13. What are the limits of savings calculations?**

They depend on entered data. Analytics counts eligible monthly income for included months without daily proration. A short date range can therefore be misleading if interpreted as daily cash flow.

**14. How is EMI calculated?**

For principal P, monthly rate r and n months, the payment is P × r ÷ (1 − (1 + r)⁻ⁿ). Zero interest uses P ÷ n. The final repayment absorbs rounding differences. Fees and changing rates can alter a lender's actual schedule.

**15. How do you prevent duplicate entries?**

The form guards a pending submission and requires confirmation after OCR. A deliberate second entry can still duplicate a purchase. A database idempotency key would offer stronger guarantees.

**16. How would you scale this?**

Keep rollups in SQL, paginate lists, inspect query plans and monitor storage, function latency and provider costs. For larger statements, consider a queued worker and atomic database writes. No load-test capacity is claimed.

## OCR, statements and AI

**17. What happens to a receipt photo?**

In the current scanner, Tesseract.js runs in a browser worker. The user reviews the suggested fields and confirms a ledger entry. The photo is not sent to the server by this workflow.

**18. How accurate is recognition?**

Local Chrome extracted Green Leaf Grocery, ₹640 and 12 December 2026 from the synthetic image. That is one example. A credible accuracy figure needs a labelled, diverse receipt set and field-level matches.

**19. What can go wrong with OCR?**

Glare, curled paper, small print, mixed languages and several totals can mislead the English model or parser. Retake, upload, edit or enter manually. Confidence cannot certify the amount.

**20. Does OCR require a third-party CDN?**

The build copies worker, WASM and language assets to the app origin. The first load still requires access to those files. Device speed affects recognition time.

**21. How is the bank statement analysed?**

An Edge Function parses supported CSV columns, checks dates and debit/credit direction, assigns rule-based categories and totals the rows. The example yields ₹60,000 credited and ₹30,000 debited. PDF analysis is unavailable.

**22. How do you avoid counting the same purchase twice?**

Statement processing writes to its own tables. It never creates expense entries. Comparing a statement with the ledger is a separate activity.

**23. Is the AI model trained by Monetiq?**

No. The server selects a configured external provider and supplies a prompt with relevant account context. The project implements retrieval, instructions, metering and conversation handling.

**24. What does the AI provider see?**

The question, limited recent conversation, spending summaries, income details, category budgets and debt figures. The ledger query covers up to 100 expenses over 90 days and marks partial results. Statement rows are excluded. Avoid personal identifiers in messages.

**25. What if the AI gives bad advice?**

Treat it as educational assistance. Cross-check amounts against the ledger. The prompt restricts investment advice, but a prompt cannot guarantee correctness. Decisions with significant consequences warrant qualified advice.

**26. What happens when the provider fails or quota runs out?**

The interface reports an error or limit. The server checks a shared allowance of two successful generations per week, resetting Monday at midnight IST. Users can still inspect their budgets and ledger.

## Trust and delivery

**27. How do you authenticate users?**

Supabase Auth handles email/password and configured Google sign-in. The callback establishes a session. Middleware redirects private requests without a valid user. The local rehearsal used simulated auth endpoints. Live Google OAuth still needs verification.

**28. What prevents access to another user's records?**

Postgres row-level policies and storage policies enforce access in the intended schema. Admin permissions are checked separately. Service-role handlers must explicitly verify the caller and ownership. Hosted policy parity requires a separate check.

**29. Why was upload cleanup important?**

A privileged cleanup block can run even after a rejected request. Only a validated caller-owned path is eligible for deletion. Local regression tests cover all three processing handlers.

**30. Are secrets embedded in the web app?**

The browser uses a public project URL and scoped public key. Privileged keys stay server-side. A synthetic service-role marker was absent from the isolated client build. That test does not certify the hosting configuration.

**31. Can users install it?**

The manifest provides standalone display, icons and a root launch URL. Chrome reported no local installability errors. Device installation and installed camera behaviour still need physical testing.

**32. What works offline?**

A controlled navigation can display a generic reconnect page. The worker does not cache financial pages or queue payments or expenses. A live session and network are needed for normal account operations.

**33. How is it released?**

Netlify builds Next.js from the approved branch configuration. Supabase functions have a separate release process. A frontend rollback alone does not restore function code. See the [release report](RELEASE_REPORT.md).

**34. What does it cost?**

Costs depend on hosting traffic, database and storage consumption, and provider usage. Local receipt recognition uses device resources. The quota limits ordinary AI use. No fixed operating cost has been established.

**35. What is unfinished?**

The financial health score is marked as forthcoming. Alerts are demonstrated in-app. Broader statement compatibility, additional OCR languages, physical-device testing and transparent score validation are future work.

**36. What evidence supports this demonstration?**

The local production build passed. Automated tests cover UI, calculations and isolated function behaviour. Browser checks used synthetic records. Live provider quality, hosted database policies and production installation were outside those tests.
