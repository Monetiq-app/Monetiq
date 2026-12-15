# Monetiq

**Take control of your money. Make every rupee count.**

Monetiq is an AI-powered personal finance platform built for India. It brings everyday money management into one place, helping people understand their spending, plan budgets, track debts, and make more informed financial decisions.

**Live app:** https://monetiq-app.netlify.app  
**Repository:** https://github.com/Monetiq-app/Monetiq

---

## What you can do with Monetiq

- **Personal finance dashboard** — get an at-a-glance view of your financial activity.
- **Expense tracking** — record and manage expenses in a central ledger.
- **Budget planning** — set budgets and monitor spending against them.
- **Analytics** — explore spending patterns and category-wise breakdowns.
- **AI finance assistant** — ask questions and get contextual financial insights.
- **Bill scanning (OCR)** — extract expense details from uploaded bill images.
- **Bank statement analysis** — upload a statement for a separate, read-only analysis.
- **Debt tools** — review debt information and explore loan-closure suggestions.
- **Expense alerts and financial health** — stay aware of spending activity and your financial position.

> Monetiq is an informational money-management tool, not a substitute for professional financial, tax, or investment advice. Always review extracted information and AI-generated suggestions before acting on them.

## Built for India

- INR (₹) as the platform currency.
- Indian lakh-style number formatting, such as `₹1,24,560`.
- Designed around everyday personal-finance workflows.

## Tech stack

| Area | Technologies |
| --- | --- |
| Application | Next.js 14, React 18, TypeScript |
| Styling and UI | Tailwind CSS, Lucide |
| Backend and database | Supabase, PostgreSQL |
| Authentication | Supabase Auth, `@supabase/ssr` |
| Validation | Zod |
| Data visualization | Recharts |
| OCR | Tesseract.js |
| Testing | Vitest, Playwright |

## How Monetiq handles your financial data

A few important design principles guide the application:

- **One expense ledger:** manual entries and OCR-created expenses are the supported ledger write paths. Budgets, analytics, and expense alerts use the ledger as their spending source.
- **Separate statement analysis:** bank statement analysis is read-only and is kept separate from the expense ledger. Statement data is not silently converted into ledger expenses.
- **Temporary document processing:** uploaded documents are staged for extraction and deleted by the processing function after extraction.
- **Server-side AI controls:** AI usage is tracked and enforced on the server. Provider keys are stored in Supabase Vault rather than client-readable fields.
- **Access control:** Supabase Row Level Security (RLS) policies protect user data.

## Getting started

### Prerequisites

- Node.js (20 recommended)
- npm
- A Supabase project

### 1. Clone the repository

```bash
git clone https://github.com/Monetiq-app/Monetiq.git
cd Monetiq
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Add the values for your Supabase project and any other integrations required by the features you enable. See `.env.example` for the exact variable names.

**Never commit `.env.local`, service-role keys, or AI provider secrets.**

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Useful commands

```bash
npm run dev          # Start the local development server
npm run build        # Create a production build
npm run start        # Run the production build locally
npm run typecheck    # Run TypeScript checks
npm test             # Run unit and logic tests
npm run test:e2e     # Run Playwright end-to-end tests
npm run test:int     # Run integration tests (requires configured backend)
```

The OCR preparation script runs automatically before development and production builds.

## Project structure

```
src/
  app/
    (app)/          Authenticated product pages
    (admin)/        Admin routes
    (auth)/         Authentication routes
    (public)/       Public pages, including privacy and terms
  components/
    auth/           Authentication components
    dashboard/      Dashboard UI
    expenses/       Expense-related UI
    landing/        Landing page components
    profile/        Profile components
    shell/          Application layout and navigation
    ui/             Reusable UI components
  lib/
    api/             API helpers
    finance.ts       Financial calculations and shared logic
    ocr/             OCR utilities
    queries/         Data queries
    report/          Reporting utilities
    supabase/        Supabase clients
    validation/      Input validation
supabase/
  migrations/        Database migrations
  functions/         Supabase Edge Functions
  tests/             Database and backend tests
tests/               Unit and validation tests
e2e/                 End-to-end tests
docs/                Project documentation
```

## Security and privacy

Financial information is sensitive. Monetiq uses Supabase authentication, Row Level Security, validated inputs, and server-side handling for privileged operations. Uploaded source documents are treated as temporary processing files rather than a permanent document archive.

Please review the [Privacy Policy](https://monetiq-app.netlify.app/privacy) and [Terms](https://monetiq-app.netlify.app/terms) in the app before using the service.

## Current status

Monetiq is actively being developed. Features, interfaces, and workflows may evolve as the product is tested and improved.

## Contributing

Issues, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-feature`.
3. Make your changes and run the relevant checks.
4. Open a pull request with a clear description of the change.

## The idea

Personal finance should feel understandable, not overwhelming. Monetiq aims to turn scattered financial activity into clear information people can use to make better everyday money decisions.

---

Built with care for better money habits.
