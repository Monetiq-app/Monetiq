# Monetiq architecture

This describes the local candidate on feature/pwa. Hosted configuration, policies and function versions must be checked separately before publication.

## What runs where

```mermaid
flowchart TD
  Browser["Browser or installed web app"] --> Next["Next.js App Router and middleware on Netlify"]
  Next --> Auth["Supabase Auth"]
  Browser --> UI["React UI and TanStack Query"]
  UI --> API["Typed client API"]
  API --> Auth
  API --> DB["Postgres tables and RPCs under user policies"]
  API --> Stage["Private staging buckets"]
  API --> Edge["Supabase Edge Functions"]
  Edge --> Stage
  Edge --> DB
  Edge --> Vault["Vault and provider configuration"]
  Edge --> Model["Configured external AI provider"]
  UI --> OCR["Local Tesseract.js worker and WASM"]
  OCR --> Review["Editable review"]
  Review -->|Confirmed fields| API
```

**Frontend** · Next.js 14 routes live in `src/app`. React, TypeScript, Tailwind tokens, Poppins and Motion provide the interface. Shared shell navigation adapts to a sidebar or bottom bar and More. Recharts renders trends. FilterPanel handles opening, dismissal and reset/apply actions. Page components own draft and applied values, so editing a draft does not change the query. Search remains independent.

**Data access** · Hooks in `src/lib/queries` use TanStack Query. The adapter in `src/lib/api/index.ts` calls Supabase directly for user-scoped operations and SQL RPCs for aggregates. Edge Functions perform privileged processing. Browser credentials are the public project configuration and the user's session. Privileged credentials belong on the server.

## Identity and controls

1. Email/password or configured Google OAuth establishes a Supabase session. The callback exchanges the code. Middleware refreshes cookies and redirects signed-out private requests to login. Signed-in root requests go to Dashboard. Password recovery has a separate route.
2. Terms and role checks govern UI access. Database row-level security and RPC permissions are the data boundary. A hidden navigation link alone cannot enforce access.
3. Privileged handlers authenticate, verify account status and explicitly check ownership because service credentials bypass ordinary row policies. An upload path must have the authenticated user ID and a single permitted filename before it becomes eligible for cleanup.
4. Session transitions clear cached identity and query data. Sign-out redirects open views to login. This does not remove downloads, screenshots or data a user has saved elsewhere.

## Database map

| Domain | Primary records and relationship |
| --- | --- |
| Identity | Auth users have profiles. Role permissions, terms acceptance and audit records support access management. |
| Personal money | User-owned expense_ledger entries reference categories. income_sources, budgets and debts describe the plan. |
| Aggregation | analytics_category_rollup and analytics_monthly_rollup group ledger rows. budget_progress compares category spend with caps. An optional daily rollup supplies finer detail. |
| Statements | bank_statement_uploads owns the processing status. Transactions and analysis results refer to its upload ID. |
| Assistance | ai_chat_conversations owns messages. ai_usage_log supports metering. Provider configuration references server-managed secrets. |
| Operations | Alert settings and notifications, help desk tickets and messages, privacy requests and admin audit logs remain separate. |

The SQL history in `supabase/migrations` defines the intended schema. No migration is part of this release. Monthly income is counted for eligible months, with one-time income in its applicable month. Partial date selections do not prorate monthly salary. Left over is income less recorded spending. It does not reconcile bank balances or subtract a debt again automatically.

## Three different data flows

```mermaid
sequenceDiagram
  actor User
  participant UI as Browser
  participant DB as Supabase
  participant Edge as Edge Function
  participant AI as Provider
  User->>UI: Choose photo or take picture
  UI->>UI: Recognise locally and parse likely fields
  UI-->>User: Review, correct or cancel
  User->>UI: Confirm expense
  UI->>DB: Write ledger fields
  User->>UI: Choose statement CSV
  UI->>DB: Stage file and create processing record
  UI->>Edge: Send path and upload ID
  Edge->>DB: Check owner, parse, store statement rows and totals
  Edge->>DB: Attempt cleanup of validated staged object
  User->>UI: Ask a question
  UI->>Edge: Send message and optional conversation ID
  Edge->>DB: Check account, quota and ownership, read context
  Edge->>AI: Send question, recent turns and selected financial context
  AI-->>Edge: Generated answer
  Edge->>DB: Persist conversation and record usage
  Edge-->>UI: Answer, disclosure and allowance
```

**Receipt** · The scan page uses the browser camera or a JPG, PNG or WebP up to 10 MB. A worker loads first-party English recognition assets prepared by `scripts/prepare-ocr.mjs`. Token patterns suggest a merchant, amount and date. Confidence measures text recognition. Every result requires review. An older server receipt route is separate from the local scanner. Loan-document staging is also separate.

**Statement** · The current demo supports the supplied CSV layout. Date, description, debit and credit are parsed deterministically. Rules suggest categories. The service checks the caller's path and processing record, persists structured data separately and attempts raw-object deletion in cleanup. A failed upload or interrupted function can leave a staged object or partial records. Cleanup is best effort. There is no automatic ledger import.

**AI** · Chat checks the shared allowance before generation. The server reads provider configuration and the key through Vault. It summarises up to 100 recent expenses in a 90-day window ending today in India, flags truncation, and includes category totals, budgets, active income details and debt figures. For an owned conversation it includes up to four previous messages clipped to 2,000 characters each. Statement rows, merchant and lender fields are excluded from the financial query. Users can still disclose details through free text or custom category names. A configured OpenAI or Anthropic service receives this context. Provider or context errors surface to the user. Loan suggestions have a separate handler.

## Hosting and offline behaviour

Netlify uses the Next.js plugin, Node 20 in the repository configuration and the production build output. Supabase functions are versioned separately. The manifest starts at the site root with standalone display and ordinary and maskable icons. Production registers `/sw.js`. It fetches same-origin GET navigations with no-store and returns a generic 503 retry page on network failure. It does not store pages in Cache Storage, intercept API calls for replay or queue writes. Installation and camera permissions depend on a compatible secure browser. Localhost is useful for desktop testing. A phone needs its own reachable secure origin.
